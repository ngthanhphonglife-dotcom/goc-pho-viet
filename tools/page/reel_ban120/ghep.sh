# ghép sáu đoạn + nhạc
cd /home/claude/r120/out; for i in 0 1 2 3 4 5; do echo "file 'p$i'"; done > l.txt
ffmpeg -y -loglevel error -f concat -safe 0 -i l.txt -c copy -f mp4 v.mp4 && ffmpeg -y -loglevel error -i v.mp4 -f s16le -ar 48000 -ac 2 -i a.pcm -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k -af "loudnorm=I=-15:TP=-1.5" -movflags +faststart -t 33.6 reel.mp4
