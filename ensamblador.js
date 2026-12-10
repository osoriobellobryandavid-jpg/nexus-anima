import fs from "fs";
import { execSync } from "child_process";

const CLAVE_ELEVENLABS = process.env.ELEVENLABS_API_KEY;
const ID_VOZ_ESPANOL = "pNInz6obpgDQGcFmaJgB"; // Reemplaza por tu voz elegida en ElevenLabs

async function generarVoz(texto, archivoSalida) {
  const respuesta = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${ID_VOZ_ESPANOL}`, {
    method: "POST",
    headers: {
      "xi-api-key": CLAVE_ELEVENLABS,
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      text: texto,
      model_id: "eleven_multilingual_v2",
      voice_settings: { stability: 0.45, similarity_boost: 0.8 }
    })
  });

  if (!respuesta.ok) throw new Error("Error al generar audio en ElevenLabs");
  const buffer = Buffer.from(await respuesta.arrayBuffer());
  fs.writeFileSync(archivoSalida, buffer);
}

async function producirPelicula() {
  const narracion = [
    "Antes del tiempo, antes de la vida, existía un universo infinito... pero incluso las estrellas pueden morir.",
    "Kael... ha despertado. Si alcanza el núcleo del universo, toda existencia desaparecerá.",
    "Mientras exista una sola estrella... jamás tendrás el universo."
  ].join(" ");

  console.log("Generando narración neural...");
  await generarVoz(narracion, "voz_guardian.mp3");

  console.log("Ensamblando escenas en alta definición con FFmpeg...");
  const comandoFFmpeg = [
    "ffmpeg -y",
    "-i escena1.mp4 -i escena2.mp4 -i escena3.mp4",
    "-i voz_guardian.mp3 -i musica_epica.mp3",
    '-filter_complex "',
    "[0:v]scale=1920:1080:force_original_aspect_ratio=decrease,pad=1920:1080:(ow-iw)/2:(oh-ih)/2,setsar=1[v0];",
    "[1:v]scale=1920:1080:force_original_aspect_ratio=decrease,pad=1920:1080:(ow-iw)/2:(oh-ih)/2,setsar=1[v1];",
    "[2:v]scale=1920:1080:force_original_aspect_ratio=decrease,pad=1920:1080:(ow-iw)/2:(oh-ih)/2,setsar=1[v2];",
    "[v0][v1][v2]concat=n=3:v=1:a=0[vfinal];",
    '[3:a]volume=1.3[voz];[4:a]volume=0.35[mus];[voz][mus]amix=inputs=2:duration=longest[afinal]"',
    '-map "[vfinal]" -map "[afinal]" -c:v libx264 -pix_fmt yuv420p -r 24 el_ultimo_guardian_hd.mp4'
  ].join(" ");

  execSync(comandoFFmpeg, { stdio: "inherit" });
  console.log("Película ensamblada: el_ultimo_guardian_hd.mp4");
}

producirPelicula().catch(console.error);
