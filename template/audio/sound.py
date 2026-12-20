# Music edit and effects of this film. Run:  tl sound
# Effects go on the frame where the picture lands (read the times from docs/02_storyboard.md), never a moment before.
import tlsound as S
m = S.open_film()
# m.music('audio/in/track.mp3', src=0.10, dur=10, at=0)
# m.add(0.50, S.hit(70), .6)
m.finish()
