import { spawn } from 'child_process';

export function transcodeVideo(
  inputPath: string,
  outputPath: string,
): Promise<void> {
  return new Promise((resolve, reject) => {
    const ffmpeg = spawn('ffmpeg', [
      '-y',
      '-i',
      inputPath,
      '-c:v',
      'libx264',
      '-preset',
      'fast',
      '-crf',
      '23',
      '-c:a',
      'aac',
      '-hls_time',
      '6',
      '-hls_playlist_type',
      'vod',
      '-hls_segment_filename',
      `${outputPath}/segment_%03d.ts`,
      '-f',
      'hls',
      `${outputPath}/index.m3u8`,
    ]);

    ffmpeg.stderr.on('data', (data) => {
      console.log(data.toString());
    });

    ffmpeg.on('error', reject);

    ffmpeg.on('close', reject);

    ffmpeg.on('close', (code) => {
      if (code === 0) {
        resolve();
      } else {
        reject(new Error(`FFmpeg exited with code ${code}`));
      }
    });
  });
}
