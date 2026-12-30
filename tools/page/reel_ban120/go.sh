cd /home/claude/r120; n=2016; c=6; rm -f out/p*.mp4
for i in $(seq 0 $((c-1))); do node render.mjs vid $((n*i/c)) $((n*(i+1)/c)) out/p$i & done; wait; ls out/p*
