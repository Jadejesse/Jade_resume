import { asset } from './asset.js';
import { createSoundEffects } from './soundEffects.js';

export const sounds = createSoundEffects({
  tile: asset('assets/audio/tile.mp3'),
  konami: asset('assets/audio/konami.mp3'),
  avatar: 'https://cdn.pixabay.com/audio/2022/11/22/audio_3d52a1d6cc.mp3',
});
