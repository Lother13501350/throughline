"""tl sound: run the film's own audio/sound.py with the sound kit on its path"""
import os, runpy, sys
if not os.path.exists('audio/sound.py'): sys.exit('no audio/sound.py here')
runpy.run_path('audio/sound.py', run_name='__main__')
