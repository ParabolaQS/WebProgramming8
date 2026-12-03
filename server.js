import express from 'express';
import { fileURLToPath } from 'node:url';
const app = express();
const publicDirectory = fileURLToPath(new URL('./public/', import.meta.url));
app.use(express.static(publicDirectory));
const port = process.env.PORT || 3000;
app.listen(port, () => console.log(`Study programme server: http://localhost:${port}`));
