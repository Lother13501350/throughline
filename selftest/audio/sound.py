import tlsound as S
m = S.open_film(); m.music('audio/in/clicks.wav', src=.25, dur=4, at=0, fade_out=.3)
for k, y in enumerate((S.hit(), S.tick(), S.drop(), S.air(), S.rub(), S.string(), S.bell(), S.grain(.4))): m.add(k * .5, y, .4, pan=(-1) ** k * .4)
m.finish()
