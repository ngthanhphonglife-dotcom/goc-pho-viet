"""Đăng gói nội dung mới nhất lên Fanpage bằng Meta Graph API.
Cần biến môi trường FB_PAGE_ID và FB_PAGE_TOKEN (token Page dài hạn). Mặc định chỉ chạy thử, thêm --that de dang."""
import os, sys, json, time, requests
V="https://graph.facebook.com/v21.0"
def main():
    live="--that" in sys.argv
    info=json.load(open(os.path.join(os.environ.get("GPV_OUT",os.path.join(os.path.dirname(os.path.abspath(__file__)),"out")),"moi-nhat.json"))); d=info["dir"]
    cap=open(d+"/caption.txt").read()
    print("Gói:",d,"| chế độ:","ĐĂNG THẬT" if live else "chạy thử (không đăng)")
    if not live: return
    pid=os.environ.get("FB_PAGE_ID","1324569670746992"); tok=os.environ.get("FB_PAGE_TOKEN")  # không có token: proxy của môi trường tự gắn header Authorization (network secret)
    H={"Authorization":"OAuth "+tok} if tok else {}
    T={"access_token":tok} if tok else {}
    def chk(r):
        j=r.json()
        if r.status_code>=300 or "error" in j: raise SystemExit("Lỗi: "+json.dumps(j,ensure_ascii=False))
        return j
    # 1. bài ảnh
    r=chk(requests.post(f"{V}/{pid}/photos",data={"caption":cap,**T},files={"source":open(d+"/bai.png","rb")})); print("bài:",r)
    # 2. tin ảnh (tải ảnh chưa xuất bản rồi tạo story)
    u=chk(requests.post(f"{V}/{pid}/photos",data={"published":"false",**T},files={"source":open(d+"/tin.png","rb")}))
    s=chk(requests.post(f"{V}/{pid}/photo_stories",data={"photo_id":u["id"],**T})); print("tin:",s)
    # 3. reel (3 bước)
    st=chk(requests.post(f"{V}/{pid}/video_reels",data={"upload_phase":"start",**T})); vid=st["video_id"]
    data=open(d+"/reel.mp4","rb").read()
    chk(requests.post(f"https://rupload.facebook.com/video-upload/v21.0/{vid}",headers={**H,"offset":"0","file_size":str(len(data))},data=data))
    fin=chk(requests.post(f"{V}/{pid}/video_reels",data={"upload_phase":"finish","video_id":vid,"video_state":"PUBLISHED","description":cap,**T})); print("reel:",fin)
main()
