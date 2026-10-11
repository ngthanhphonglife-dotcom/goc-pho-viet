"""Nhận diện Góc Phố Việt dùng cho bài đăng: màu, logo, quầy bờ sông."""
import gamelib as g, ui
CRIM=(174,28,63); CR=(245,237,224); INK=(75,46,46); GOLD=(230,179,37)
def logo(w): return ui.svg_img(f"{g.ART}/ui/logo.svg",f"lg_{w}",w,int(w*560/900))
def _pa(pid,dx):
    im,p=g.prop(pid); return dict(kind="img",img=im,foot=(p["x"]+dx,p["foot"]),anchor=(0,p["foot"]-p["y"]))
def river_stall(dx=6510,player=True):
    a=[_pa(x,dx) for x in ("cart","canopy_2","machine_2","chalkboard_2","stool_a","stool_b","table_red")]
    if player: a.append(dict(id="player",foot=(1690+dx,1500),pose="serve",face="happy"))
    return a
