import { assertOk, collectProductionTextFiles, finish, readText, relativeProject } from './shared_checks';

const banned = ['showRewarded', 'showRewardedVideo', 'rewardVideo', 'onRewarded', 'RewardedVideo', 'rewarded'];

for (const file of collectProductionTextFiles()) {
  const text = readText(file);
  for (const word of banned) {
    assertOk(!text.includes(word), `Forbidden rewarded ad token "${word}" in ${relativeProject(file)}`);
  }
}

finish('check:no-rewarded');
