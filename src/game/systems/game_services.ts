import { audioSystem } from './audio_system';
import { adService } from './ad_service';
import { LocalStorageAdapter, MemoryStorageAdapter, SaveService, YandexPlayerStorageAdapter } from './save_service';
import { yandexSdk } from './yandex_sdk_adapter';

export const saveService = new SaveService([
  new YandexPlayerStorageAdapter(yandexSdk),
  new LocalStorageAdapter(),
  new MemoryStorageAdapter(),
]);

export const services = {
  sdk: yandexSdk,
  save: saveService,
  audio: audioSystem,
  ads: adService,
};
