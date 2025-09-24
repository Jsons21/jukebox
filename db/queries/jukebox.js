import db from "../client.js";

export async function resetAll() {
  await db.query(
    "TRUNCATE playlists_tracks, playlists, tracks RESTART IDENTITY CASCADE;"
  );
}

export async function createTrack({ name, duration_ms }) {
  const { rows } = await db.query(
    "INSERT INTO tracks (name, duration_ms) VALUES ($1, $2) RETURNING *;",
    [name, duration_ms]
  );
  return rows[0];
}


export async function getTracks() {
  const { rows } = await db.query("SELECT * FROM tracks ORDER BY id;");
  return rows;
}

export async function getTrackById(id) {
  const { rows } = await db.query("SELECT * FROM tracks WHERE id = $1;", [id]);
  return rows[0];
}


export async function getPlaylists() {
  const { rows } = await db.query(`SELECT * FROM playlists ORDER BY id;`);
  return rows;
}

export async function createPlaylist({ name, description }) {
  const { rows } = await db.query(
    "INSERT INTO playlists (name, description) VALUES ($1, $2) RETURNING *;",
    [name, description]
  );
  return rows[0];
}

export async function getPlaylistById(id) {
  const { rows } = await db.query(
    `
    SELECT * FROM playlists WHERE id =$1;`,
    [id]
  );
  return rows[0];
}
export async function getTracksByPlaylistId(playlistId) {
  const { rows } = await db.query(
    `
      SELECT t.*
     FROM playlists_tracks pt
     JOIN tracks t ON t.id = pt.track_id
     WHERE pt.playlist_id = $1
     ORDER BY t.id;`,
    [playlistId]
  );
  return rows;
}
export async function addTrackToPlaylist({ playlistId, trackId }) {
  const { rows } = await db.query(
    "INSERT INTO playlists_tracks (playlist_id, track_id) VALUES ($1, $2) RETURNING *;",
    [playlistId, trackId]
  );
  return rows[0];
}


export async function linkExists({ playlistId, trackId }) {
  const r = await db.query(
    `SELECT 1 FROM playlists_tracks WHERE playlist_id = $1 AND track_id = $2;`,
    [playlistId, trackId]
  );
  return r.rowCount > 0;
}