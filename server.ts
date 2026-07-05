import express from "express";
import path from "path";
import fs from "fs";
import axios from "axios";

// Extractor imports
import unzipper from 'unzipper';
// @ts-ignore
import { createExtractorFromFile } from 'node-unrar-js';
import sevenZ from 'node-7z';
import sevenBin from '7zip-bin';

const app = express();
const PORT = 3000;

import cors from "cors";
app.use(cors());
app.use(express.json());


// API route to proxy and extract ROM
app.get("/api/health", (req, res) => {
  res.json({ status: "ok" });
});

app.get(["/api/rom", "/api/rom/:filename"], async (req, res) => {
  const romUrl = req.query.url as string;
  if (!romUrl) return res.status(400).send("Missing url");

  console.log("Downloading ROM from:", romUrl);
  
  try {
    const ext = path.extname(romUrl).toLowerCase();
    
    // Download to temp file
    const tempFilePath = path.join("/tmp", `downloaded_rom_${Date.now()}${ext}`);
    const response = await axios({
      url: romUrl,
      method: 'GET',
      responseType: 'stream',
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
      }
    });

    const writer = fs.createWriteStream(tempFilePath);
    response.data.pipe(writer);

    await new Promise<void>((resolve, reject) => {
      writer.on('finish', () => resolve());
      writer.on('error', reject);
    });

    console.log("Downloaded to:", tempFilePath);

    // Extract
    const extractDir = path.join("/tmp", `extracted_${Date.now()}`);
    fs.mkdirSync(extractDir, { recursive: true });

    if (ext === '.zip') {
      await fs.createReadStream(tempFilePath)
        .pipe(unzipper.Extract({ path: extractDir }))
        .promise();
    } else if (ext === '.rar') {
      const extractor = await createExtractorFromFile({
        filepath: tempFilePath,
        targetPath: extractDir
      });
      extractor.extract({ files: (f) => true });
    } else if (ext === '.7z') {
      await new Promise((resolve, reject) => {
        const myStream = sevenZ.extractFull(tempFilePath, extractDir, {
          $bin: sevenBin.path7za
        });
        myStream.on('end', () => resolve(true));
        myStream.on('error', (err) => reject(err));
      });
    } else {
      // Just copy directly
      fs.copyFileSync(tempFilePath, path.join(extractDir, `game${ext}`));
    }

    // Find the .sfc or .smc file inside extractDir
    let gameFile = "";
    const files = fs.readdirSync(extractDir);
    // basic recursive search
    const findRom = (dir: string) => {
      const list = fs.readdirSync(dir);
      for (const item of list) {
        const full = path.join(dir, item);
        const stat = fs.statSync(full);
        if (stat.isDirectory()) {
          findRom(full);
        } else {
        const lower = item.toLowerCase();
          const validExts = ['.sfc', '.smc', '.nes', '.gba', '.gb', '.gbc', '.n64', '.z64', '.gen', '.md', '.bin', '.iso', '.cue'];
          if (validExts.some(e => lower.endsWith(e))) {
            gameFile = full;
          }
        }
      }
    };
    findRom(extractDir);

    if (!gameFile) {
        // If not found, maybe it's the raw file we downloaded
        if (!ext.includes('zip') && !ext.includes('rar') && !ext.includes('7z') && ext !== '') {
            gameFile = tempFilePath;
        } else {
             // Let's verify if the file is actually an HTML error page (e.g. Google Drive limits)
             const head = fs.readFileSync(tempFilePath, { encoding: 'utf8', flag: 'r' }).substring(0, 500);
             if (head.toLowerCase().includes('<!doctype html') || head.toLowerCase().includes('<html')) {
                 return res.status(400).send("The provided URL returned an HTML page instead of a ROM file. Note: Google Drive direct links often return standard HTML pages for files heavily downloaded or larger than virus-scan limits.");
             }
             gameFile = tempFilePath; // fallback assume it is raw rom with no extension
        }
    } else {
       // Validate the extracted gameFile isn't an HTML document incorrectly passed
       const head = fs.readFileSync(gameFile, { encoding: 'utf8', flag: 'r' }).substring(0, 500);
       if (head.toLowerCase().includes('<!doctype html') || head.toLowerCase().includes('<html')) {
           return res.status(400).send("The provided URL or archive contained an HTML page instead of a valid ROM file.");
       }
    }

    res.sendFile(gameFile);
  } catch (err: any) {
    console.error("Error extracting rom:", err);
    res.status(500).send("Error extracting rom: " + err.message);
  }
});

import { createServer as createViteServer } from "vite";

async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    // app.use(express.static('dist'));
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on port ${PORT}`);
  });
}

startServer();
