// How every MP4 is made: this computer's own H.264 encoder where it has a good one, else x264; colours as video players expect them.
import { spawnSync } from 'node:child_process'; import { MAC } from './core.mjs';
const enc = (n) => spawnSync('ffmpeg', ['-hide_banner', '-v', 'error', '-h', 'encoder=' + n], { encoding: 'utf8' }).stdout?.includes('Encoder ' + n);
export const TO709 = 'out_color_matrix=bt709:out_range=tv:flags=lanczos+accurate_rnd+full_chroma_int';
export const labels = (title) => ['-color_primaries', 'bt709', '-color_trc', 'bt709', '-colorspace', 'bt709', '-color_range', 'tv', '-bsf:v', 'h264_metadata=colour_primaries=1:transfer_characteristics=1:matrix_coefficients=1:video_full_range_flag=0', '-movflags', '+faststart', '-metadata', 'title=' + title];
export const picture = (isSoftware) => { const hw = MAC && !isSoftware && enc('h264_videotoolbox'); return (q, crf) => hw ? ['-c:v', 'h264_videotoolbox', '-q:v', q, '-profile:v', 'high', '-g', '120', '-allow_sw', '0'] : ['-c:v', 'libx264', '-preset', 'slow', '-crf', crf, '-profile:v', 'high', '-g', '120']; };
export const aac = () => (MAC && enc('aac_at') ? 'aac_at' : 'aac');
