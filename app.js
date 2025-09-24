import express from "express";
import db from "./db/client.js";
import {
  addTrackToPlaylist,
  createPlaylist,
  getPlaylistById,
  getPlaylists,
  getTrackById,
  getTracks,
  getTracksByPlaylistId,
  linkExists,
} from "#db/queries/jukebox";

const app = express();
app.use(express.json());

//tracks
app.get("/tracks", async (req, res) => {
  try {
    const rows = await getTracks();
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).end();
  }
});

app.get("/tracks/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id))
      return res.status(400).json({ error: "Invalid id" });

    const track = await getTrackById(id);
    if (!track) return res.status(404).json({ error: "Track not found" });
    res.json(track);
  } catch (err) {
    console.error(err);
    res.status(500).end();
  }
});

//Playlists

app.get("/playlists", async (req, res) => {
  try {
    const rows = await getPlaylists();
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).end();
  }
});

app.post("/playlists", async (req, res) => {
  try {
    const { name, description } = req.body ?? {};
    if (!name || !description)
      return res.status(400).json({ error: "name or description missing" });
    const playlist = await createPlaylist({ name, description });
    res.status(201).json(playlist);
  } catch (err) {
    console.error(err);
    res.status(500).end();
  }
});

app.get("/playlists/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id))
      return res.status(400).json({ error: "Invalid id" });

    const playlist = await getPlaylistById(id);
    if (!playlist) return res.status(404).json({ error: "Playlist not found" });
    res.json(playlist);
  } catch (err) {
    console.error(err);
    res.status(500).end();
  }
});

app.get("/playlists/:id/tracks", async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id))
      return res.status(400).json({ error: "Invalid id" });

    const playlist = await getPlaylistById(id);
    if (!playlist) return res.status(404).json({ error: "Playlist not found" });

    const tracks = await getTracksByPlaylistId(id);
    res.json(tracks);
  } catch (err) {
    console.error(err);
    res.status(500).end();
  }
});

app.post("/playlists/:id/tracks", async (req, res) => {
  try {
    const playlistId = Number(req.params.id);
    if (!Number.isInteger(playlistId))
      return res.status(400).json({ error: "Invalid Id" });

    const { trackId } = req.body ?? {};
    const tId = Number(trackId);
    if (!Number.isInteger(tId))
      return res.status(400).json({ error: "trackId required" });

    const playlist = await getPlaylistById(playlistId);
    if (!playlist) return res.status(404).json({ error: "Playlist not found" });

    const track = await getTrackById(tId);
    if (!track) return res.status(400).json({ error: "Track not found" });

    if (await linkExists({ playlistId, trackId: tId })) {
      return res.status(400).json({ error: "Track already in playlist" });
    }
    const link = await addTrackToPlaylist({ playlistId, trackId: tId });
    return res.status(201).json(link);
  } catch (err) {
    console.error(err);
    res.status(500).end();
  }
});

export default app;