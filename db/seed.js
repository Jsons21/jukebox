import db from "./client.js";
import { faker } from "@faker-js/faker";
import {
  createPlaylist,
  createTrack,
  resetAll,
  addTrackToPlaylist,
} from "./queries/jukebox.js";

async function seed() {
  await resetAll();

  const playlists = [];
  for (let i = 0; i < 10; i++) {
    const name = faker.music.genre();
    const description = faker.lorem.sentence();
    playlists.push(await createPlaylist({ name, description }));
  }

  const tracks = [];
  for (let i = 0; i < 20; i++) {
    const name = faker.music.songName();
    const duration_ms = faker.number.int({ min: 120_000, max: 300_000 });
    tracks.push(await createTrack({ name, duration_ms }));
  }

  for (let i = 0; i < 15; i++) {
    const playlistId = playlists[i % playlists.length].id;
    const trackId = tracks[i].id;
    await addTrackToPlaylist({ playlistId, trackId });
  }
}

await db.connect();
await seed();
await db.end();
console.log("🌱 Database seeded.");
