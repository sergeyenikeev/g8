import Phaser from 'phaser';
import { ALL_SKINS } from '../data/skins';
import type { SkinDefinition, SkinKind } from '../types/game';
import { economySystem } from '../systems/economy_system';
import { localization } from '../systems/localization_service';
import { responsiveLayout } from '../systems/responsive_layout_service';
import { services } from '../systems/game_services';
import { bindBackShortcut } from '../systems/keyboard_shortcuts';
import { restartSceneOnResize } from '../systems/scene_resize_helper';
import { Button } from '../ui/button';
import { CoinCounter } from '../ui/coin_counter';
import { fitTextToWidth } from '../ui/responsive_text';

const kindTitles: Record<SkinKind, string> = {
  courier: 'courier.couriers',
  hook: 'courier.hooks',
  package: 'courier.packages',
};

type CourierSceneData = {
  kind?: SkinKind;
};

type SkinCardLayout = {
  id: string;
  left: number;
  right: number;
  top: number;
  bottom: number;
  width: number;
  height: number;
  imageBottom: number;
  titleTop: number;
  titleBottom: number;
  buttonTop: number;
  buttonBottom: number;
};

type CourierLayout = {
  width: number;
  height: number;
  activeKind: SkinKind;
  cards: SkinCardLayout[];
};

export class CourierScene extends Phaser.Scene {
  private activeKind: SkinKind = 'courier';
  private lastLayout: CourierLayout | null = null;

  constructor() {
    super('courier');
  }

  init(data: CourierSceneData): void {
    if (data.kind === 'hook' || data.kind === 'package' || data.kind === 'courier') {
      this.activeKind = data.kind;
    } else {
      this.activeKind = 'courier';
    }
  }

  create(): void {
    document.body.dataset.krukScene = 'courier';
    restartSceneOnResize(this, () => ({ kind: this.activeKind }));
    services.sdk.gameplayStop();
    services.ads.setGameplayActive(false);
    this.add.image(this.scale.width / 2, this.scale.height / 2, 'city_bg').setDisplaySize(this.scale.width, this.scale.height);

    const safe = responsiveLayout.getSafeArea(this.scale.width, this.scale.height);
    const save = services.save.get();
    const headerY = safe.y + 26;
    const goBack = () => this.scene.start('main-menu');

    this.add
      .text(this.scale.width / 2, headerY, localization.t('courier.title'), {
        fontFamily: 'Arial, sans-serif',
        fontSize: `${Math.max(32, safe.fontMain + 8)}px`,
        color: '#ffffff',
        fontStyle: '700',
      })
      .setOrigin(0.5);
    new CoinCounter(this, safe.x + 110, headerY, localization.t('menu.coins', { coins: save.coins }));
    new Button(this, this.scale.width - safe.x - 108, headerY, {
      width: Math.min(216, Math.max(180, safe.width * 0.23)),
      height: safe.buttonHeight,
      label: localization.t('common.back'),
      variant: 'ghost',
      onClick: goBack,
    });

    const tabBottom = this.drawTabs();
    const cards = this.drawActiveKind(tabBottom + Math.max(18, 24 * safe.scale));
    this.lastLayout = {
      width: this.scale.width,
      height: this.scale.height,
      activeKind: this.activeKind,
      cards,
    };
    bindBackShortcut(this, goBack);
    this.installTestApi();
  }

  private drawTabs(): number {
    const safe = responsiveLayout.getSafeArea(this.scale.width, this.scale.height);
    const kinds: SkinKind[] = ['courier', 'hook', 'package'];
    const tabHeight = Math.max(42, Math.min(48, safe.buttonHeight * 0.86));
    const gap = Math.max(10, Math.round(14 * safe.scale));
    const tabWidth = Math.min(210, (safe.width - gap * 2) / 3);
    const totalWidth = tabWidth * 3 + gap * 2;
    const startX = this.scale.width / 2 - totalWidth / 2 + tabWidth / 2;
    const headerY = safe.y + 26;
    const y = Math.max(
      safe.y + Math.max(86, Math.round(92 * safe.scale)),
      headerY + safe.buttonHeight / 2 + tabHeight / 2 + 12,
    );

    kinds.forEach((kind, index) => {
      new Button(this, startX + index * (tabWidth + gap), y, {
        width: tabWidth,
        height: tabHeight,
        label: localization.t(kindTitles[kind]),
        variant: kind === this.activeKind ? 'primary' : 'ghost',
        onClick: () => {
          if (kind !== this.activeKind) {
            this.scene.restart({ kind });
          }
        },
      });
    });

    return y + tabHeight / 2;
  }

  private drawActiveKind(gridTop: number): SkinCardLayout[] {
    const safe = responsiveLayout.getSafeArea(this.scale.width, this.scale.height);
    const save = services.save.get();
    const skins = ALL_SKINS.filter((skin) => skin.kind === this.activeKind);
    const columns = 4;
    const rows = Math.ceil(skins.length / columns);
    const gapX = Math.max(16, Math.min(26, safe.width * 0.025));
    const gapY = Math.max(14, Math.min(22, safe.height * 0.03));
    const cardWidth = Math.min(178, (safe.width - gapX * (columns - 1)) / columns);
    const gridWidth = cardWidth * columns + gapX * (columns - 1);
    const startX = this.scale.width / 2 - gridWidth / 2 + cardWidth / 2;
    const bottom = this.scale.height - safe.y - 18;
    const availableHeight = bottom - gridTop;
    const cardHeight = Math.max(148, Math.min(184, (availableHeight - gapY * (rows - 1)) / rows));
    const layouts: SkinCardLayout[] = [];

    skins.forEach((skin, index) => {
      const column = index % columns;
      const row = Math.floor(index / columns);
      const x = startX + column * (cardWidth + gapX);
      const top = gridTop + row * (cardHeight + gapY);
      layouts.push(this.drawCard(skin, x, top, cardWidth, cardHeight, save));
    });

    return layouts;
  }

  private drawCard(
    skin: SkinDefinition,
    x: number,
    cardTop: number,
    width: number,
    cardHeight: number,
    save: ReturnType<typeof services.save.get>,
  ): SkinCardLayout {
    const owned = save.skins.owned.includes(skin.id);
    const selected =
      save.skins.selectedCourier === skin.id || save.skins.selectedHook === skin.id || save.skins.selectedPackage === skin.id;
    const canBuy = save.coins >= skin.price;
    const card = this.add
      .rectangle(x, cardTop + cardHeight / 2, width, cardHeight, 0x1f4364, 0.9)
      .setStrokeStyle(2, selected ? 0x35c678 : 0x8ec8f2);
    card.setOrigin(0.5);
    if (!selected && (owned || canBuy)) {
      card.setInteractive({ useHandCursor: true });
      card.on('pointerdown', () => void this.handleSkinAction(skin, owned));
    }

    const imageY = cardTop + Math.max(34, cardHeight * 0.24);
    const imageSize = Math.max(48, Math.min(64, cardHeight * 0.34));
    const image = this.add.image(x, imageY, skin.assetKey).setDisplaySize(imageSize, imageSize);
    if (skin.kind === 'hook') {
      image.setDisplaySize(Math.max(68, Math.min(82, cardHeight * 0.46)), Math.max(40, Math.min(48, cardHeight * 0.28)));
    }
    if (skin.kind === 'package') {
      image.setDisplaySize(Math.max(58, Math.min(70, cardHeight * 0.38)), Math.max(46, Math.min(56, cardHeight * 0.31)));
    }

    const buttonHeight = Math.max(40, Math.min(46, cardHeight * 0.26));
    const buttonY = cardTop + cardHeight - buttonHeight / 2 - 9;
    const titleY = Math.min(cardTop + cardHeight * 0.58, buttonY - buttonHeight / 2 - 18);
    const title = this.add
      .text(x, titleY, localization.t(skin.titleKey), {
        fontFamily: 'Arial, sans-serif',
        fontSize: '18px',
        color: '#ffffff',
        fontStyle: '700',
        align: 'center',
      })
      .setOrigin(0.5);
    fitTextToWidth(title, width - 14, 18);

    const label = selected
      ? localization.t('common.selected')
      : owned
        ? localization.t('common.select')
        : canBuy
          ? localization.t('courier.price', { coins: skin.price })
          : localization.t('common.notEnoughCoins');
    new Button(this, x, buttonY, {
      width: width - 18,
      height: buttonHeight,
      label,
      variant: selected ? 'primary' : owned || canBuy ? 'secondary' : 'ghost',
      disabled: selected || (!owned && !canBuy),
      onClick: () => void this.handleSkinAction(skin, owned),
    });

    const titleBounds = title.getBounds();
    return {
      id: skin.id,
      left: x - width / 2,
      right: x + width / 2,
      top: cardTop,
      bottom: cardTop + cardHeight,
      width,
      height: cardHeight,
      imageBottom: image.getBounds().bottom,
      titleTop: titleBounds.top,
      titleBottom: titleBounds.bottom,
      buttonTop: buttonY - buttonHeight / 2,
      buttonBottom: buttonY + buttonHeight / 2,
    };
  }

  private async handleSkinAction(skin: SkinDefinition, owned: boolean): Promise<void> {
    let save = services.save.get();
    if (!owned) {
      const buy = economySystem.buySkin(save, skin.id);
      if (!buy.ok) {
        return;
      }
      save = buy.save;
    }

    const select = economySystem.selectSkin(save, skin.id);
    if (!select.ok) {
      return;
    }

    await services.save.set(select.save);
    services.audio.playSfx(this, 'sfx_button');
    this.scene.restart({ kind: skin.kind });
  }

  private installTestApi(): void {
    const params = new URLSearchParams(window.location.search);
    if (!(import.meta.env.DEV || import.meta.env.MODE === 'test' || params.get('testApi') === '1')) {
      return;
    }

    window.__KRUK_TEST_API__ = {
      ...window.__KRUK_TEST_API__,
      getCourierLayout: () => this.lastLayout,
    };
  }
}
