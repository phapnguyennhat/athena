// The clips are generated in the mobile app (assets/mascot/build.js); both clients share them.
import cheer from '../../../../app/assets/mascot/cheer.json';
import encourage from '../../../../app/assets/mascot/encourage.json';
import idle from '../../../../app/assets/mascot/idle.json';
import note from '../../../../app/assets/mascot/note.json';
import oops from '../../../../app/assets/mascot/oops.json';
import teach from '../../../../app/assets/mascot/teach.json';

export const CLIPS = { idle, cheer, encourage, teach, note, oops };
export type Mood = keyof typeof CLIPS;
export const LOOPS: Mood[] = ['idle', 'teach', 'note'];
