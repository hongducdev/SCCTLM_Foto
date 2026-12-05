<div align="center">

<img src="site/assets/logo.svg" alt="SCCTLM_Foto" width="96" />

# 🎨 SCCTLM_Foto

**Panel retouch cho Adobe Photoshop — giao diện 100% tiếng Việt**

[![Release](https://img.shields.io/github/v/release/hongducdev/SCCTLM_Foto?style=flat-square&color=27b96a)](https://github.com/hongducdev/SCCTLM_Foto/releases/latest)
![Photoshop](https://img.shields.io/badge/Photoshop-2021%2B-31a8ff?style=flat-square&logo=adobephotoshop&logoColor=white)
![CEP](https://img.shields.io/badge/Adobe%20CEP-6.0%2B-7a5cd6?style=flat-square)
![Platform](https://img.shields.io/badge/Windows%20%7C%20macOS-lightgrey?style=flat-square)

</div>

**SCCTLM_Foto** (_Sáng chơi chữ · Tối làm màu_) là CEP Extension cho Photoshop, gom quy trình làm đẹp chân dung, ảnh cưới, thời trang và thumbnail vào một panel 5 tab: **Retouch**, **Artboard**, **Phối cảnh**, **Watermark**, **Khám phá**, cùng mục **Ủng hộ** trên thanh tiêu đề.

<div align="center">

<img src="site/assets/readme-thumbnail.png" alt="SCCTLM_Foto — panel retouch cho Photoshop" width="720" />

<img src="site/assets/readme-toi-uu-anh.png" alt="Tối ưu ảnh Photoshop với SCCTLM_Foto" width="720" />

### 🎬 Video giới thiệu

[![Xem video giới thiệu SCCTLM_Foto](https://img.youtube.com/vi/oNio__XQrMo/maxresdefault.jpg)](https://www.youtube.com/watch?v=oNio__XQrMo)

### 📖 Video hướng dẫn

[![Xem video hướng dẫn SCCTLM_Foto](https://img.youtube.com/vi/11Pcrt4Jx90/maxresdefault.jpg)](https://www.youtube.com/watch?v=11Pcrt4Jx90)

</div>

## ✨ Tính năng

- **Retouch** — Làm da, Son môi, Trắng răng, Tẩy lông, Highlight, Lông mi, Phủ phấn, Đánh khối, Trắng da, Hạt phim. Mọi thao tác tạo layer/mask riêng, không phá huỷ ảnh gốc; chạy trên RGB 8/16-bit.
- **Trước / Sau** — nút trong tab Retouch ẩn hoặc hiện mọi layer retouch do panel tạo để so với ảnh gốc, mỗi lần bấm là một bước History. Khi các layer đang ẩn, nút đổi thành đỏ với nhãn **Ảnh gốc** để không lưu nhầm ảnh chưa retouch. Layer bạn tự tạo không bị đổi; layer chạy Action thủ công ngoài panel không được tính. Panel ghi nhớ layer của mình vào metadata XMP của ảnh nên đóng rồi mở lại file PSD vẫn so sánh được (định dạng không giữ layer như JPG thì không; file xuất ra mang theo metadata này). Nếu bạn tự ẩn layer của panel thì chỉ khi **ẩn hết** nút mới coi là **Ảnh gốc**, và các lệnh khung EXIF, watermark, artboard, Hàng loạt, Chữ / Logo chỉ hiện lại những layer do chính nút Trước / Sau ẩn (Hàng loạt và Chữ / Logo làm vậy cho mọi ảnh đang mở). Nút tự cập nhật trạng thái khi bạn bấm lệnh, đổi ảnh, mở/đóng ảnh hay chọn bước History trong Photoshop; Photoshop không báo Ctrl+Z hay việc bấm con mắt ẩn/hiện layer, nên hai thao tác đó có thể trễ đến khi bạn quay lại hoặc rê chuột vào panel. Hoàn tác (Ctrl+Z) việc ẩn/hiện layer của nút này làm panel không còn nhớ layer nào do nút ẩn, nên hãy bấm lại nút thay vì hoàn tác.
- **Brush Lab** — bật Shape Dynamics + Pen Pressure bằng một nút; chỉnh Cỡ, Cứng, màu cọ và Độ sáng ngay trên panel.
- **Rim Light** — nút **Tạo Rim Light**; khi ảnh có nhóm `Rim Light` > lớp `Color` thì chọn màu (hex, hút màu, 8 màu mẫu) và Độ sáng.
- **Màu & Preset** — 6 bộ màu MHK (165 màu): bấm để áp, hoặc **Mix** tối đa 4 màu. File `.xmp` đặt vào `presets/` tự thành nút.
- **Artboard** — 27 mẫu album Facebook MHK, khổ YouTube hoặc khổ tuỳ chỉnh, kèm guide vùng an toàn.
- **Phối cảnh** — dựng hộp bằng cách kéo điểm hoặc chọn mẫu 1 / 2 / 3 điểm tụ, xem trước lưới phối cảnh trên ảnh đang mở rồi bấm **Tạo lưới** để vẽ nhóm layer `Lưới phối cảnh` phủ kín canvas làm guide. Chỉnh được cạnh trục (Tự do, Ngang 0°, Dọc 90°), ống kính (Thẳng, Góc rộng, Mắt cá), cạnh đứng 2 hoặc 3 điểm, mật độ, màu và độ mờ của lưới. Chỉ kéo điểm trong panel, không kéo trực tiếp trên canvas Photoshop. Chạy trên RGB 8/16-bit; Ctrl+Z một lần gỡ cả lưới, chạy lại thì thay lưới cũ.
- **Watermark** — đọc EXIF của ảnh đang mở rồi thêm watermark theo hai chế độ: **Mẫu gốc** (54 mẫu Xiaomi Leica, chỉnh tên máy, địa chỉ, ISO, logo hãng, bố cục, nền) hoặc **Tự tạo** (3 kiểu khung, bo góc, logo, chọn thông số, font, canh chữ, màu nền, xem trước, lưu mẫu). Vẽ lại trên ảnh đã có watermark sẽ hỏi gỡ bản cũ. Mẫu gốc dùng font MiSans, LG1056, Oxanium: cài bằng `scripts/install-watermark-fonts.ps1` nếu có thư mục `fonts/`.
- **Khám phá** — playlist YouTube SCCTLM và link cộng đồng ngay trong panel.
- **Phím tắt Action** — gán F2–F12 (kèm Shift/Ctrl) cho nút **Tạo Brush** / **Tạo Rim Light**.
- **Cập nhật một chạm** — nút **⤓** tải bản mới từ GitHub, kiểm chữ ký Ed25519 trước khi cài. Nút **↻** nạp lại panel.
- **Chạy cục bộ** — không gửi ảnh hay dữ liệu cá nhân; chỉ kết nối GitHub (cập nhật) và YouTube (tab Khám phá).

## 💻 Yêu cầu

Photoshop 2021 trở lên (đã kiểm thử trên Photoshop 2022, bản 23.2) · Windows 10/11 (64-bit) hoặc macOS 10.13+ · ảnh chế độ RGB. Bản Photoshop cũ hơn có thể mở được panel nhưng giao diện bị lệch.

## 🚀 Cài đặt

**Windows:** đóng Photoshop → chạy `install\Cai-dat-SCCTLM_Foto.bat` → mở Photoshop → **Window > Extensions > SCCTLM_Foto**.

**macOS:** đóng Photoshop → mở Terminal, chạy `bash install/Cai-dat-SCCTLM_Foto.command` (hoặc nhấp đúp file đó trong Finder; nếu macOS chặn thì chuột phải → **Open**) → mở Photoshop → **Window > Extensions > SCCTLM_Foto**.

> ⚠️ Panel chưa ký số nên script bật `PlayerDebugMode` — cho phép **mọi** extension CEP chưa ký chạy trên tài khoản đó. Tắt lại khi gỡ cài đặt.
> Panel không đóng gói ZXP: ZXP đã ký sẽ hỏng chữ ký khi nút cập nhật ⤓ ghi đè file, nên bản phát hành cài bằng script; bản cập nhật trong panel đã được kiểm chữ ký Ed25519 trước khi cài. Gặp lỗi cài đặt thì bấm **Chẩn đoán** ở cuối panel.

<details>
<summary>🍎 Cài thủ công</summary>

1. Bật `PlayerDebugMode`:
   - Windows: nhấp đúp `install\Fix-CEP-SCCTLM_Foto.reg`.
   - macOS: `for n in 9 10 11 12 13 14 15; do defaults write com.adobe.CSXS.$n PlayerDebugMode 1; done`
2. Chép thư mục plugin vào:
   - Windows: `%APPDATA%\Adobe\CEP\extensions\SCCTLM_Foto\`
   - macOS: `~/Library/Application Support/Adobe/CEP/extensions/SCCTLM_Foto/`
3. Mở Photoshop → **Window > Extensions > SCCTLM_Foto**.

> 🍎 **Mac chip Apple Silicon (M1/M2/M3…) gặp lỗi?** Bật **Rosetta**: Finder → Applications → Photoshop → chuột phải **Get Info** → tick **Open using Rosetta**, rồi mở lại Photoshop. Nếu máy chưa cài Rosetta: `softwareupdate --install-rosetta --agree-to-license`.

</details>

**Gỡ cài đặt:** Windows chạy `install\Go-cai-dat-SCCTLM_Foto.bat`, macOS chạy `bash install/Go-cai-dat-SCCTLM_Foto.command` (cả hai hỏi trước khi xoá và tắt `PlayerDebugMode`).

## 🛠️ Xử lý sự cố

| Triệu chứng | Cách xử lý |
|---|---|
| Panel không có trong **Window > Extensions** | Windows: nhấp đúp `install\Fix-CEP-SCCTLM_Foto.reg`. macOS: chạy lại `bash install/Cai-dat-SCCTLM_Foto.command`. Rồi khởi động lại Photoshop. |
| Panel báo *"Ảnh chưa ở chế độ màu RGB"* | Vào `Image > Mode > RGB Color` rồi bấm lại. |
| Panel báo lỗi nhưng chưa rõ cách xử lý, hoặc plugin không khởi động | Bấm **Chẩn đoán** ở cuối panel → **Sao chép báo cáo** rồi gửi cho SCCTLM. Báo cáo không chứa tên người dùng Windows hay ảnh của bạn. |
| Không thấy màu Rim Light | Bấm **Tạo Rim Light** trên ảnh đang mở; phần màu chỉ hiện khi có nhóm `Rim Light` > lớp `Color`. |
| Gán phím F2–F4 bị Photoshop hỏi *"Remove the conflicting action shortcuts?"* | Chọn **No** để phím chạy Action. |

## 📚 Tài liệu

[Lịch sử thay đổi](docs/project-changelog.md) · [Cấu trúc mã nguồn](docs/codebase-summary.md) · [Phát hành & cập nhật](docs/deployment-guide.md) · [Quy chuẩn giao diện](docs/design-guidelines.md)

## ⚖️ Bản quyền

Mã do **hongducdev** viết giữ bản quyền theo [`LICENSE`](LICENSE) (All rights reserved). Một số file `jsx/` có nguồn gốc từ plugin gốc, không thuộc phạm vi `LICENSE` và đang được viết lại theo quy trình clean-room — xem [`NOTICE.md`](NOTICE.md).

## ♡ Ủng hộ

Nếu SCCTLM_Foto giúp ích cho công việc của bạn, hãy đồng hành cùng SCCTLM:

<img src="img/support-qr.png" alt="Mã QR ủng hộ TPBank" width="220" />
<img src="img/support-qr-techcombank.png" alt="Mã QR ủng hộ Techcombank" width="220" />

**TPBank** · TRAN THI THUONG · `9897.6386.789`

**Techcombank** · NGUYEN HONG DUC · `3886.0510.2002`

### 🙏 Cảm ơn người đã ủng hộ

<table>
  <tr>
    <td align="center" width="140">
      <a href="https://www.facebook.com/NguyenThanhLam.02"><img src="site/assets/supporters/nguyen-thanh-lam.png" alt="Nguyễn Thành Lâm" width="72" height="72" /></a><br />
      <a href="https://www.facebook.com/NguyenThanhLam.02"><sub><b>Nguyễn Thành Lâm</b></sub></a>
    </td>
    <td align="center" width="140">
      <a href="https://www.facebook.com/long.truong.7712"><img src="site/assets/supporters/long-truong.jpg" alt="Long Trương" width="72" height="72" /></a><br />
      <a href="https://www.facebook.com/long.truong.7712"><sub><b>Long Trương</b></sub></a>
    </td>
  </tr>
  <tr>
    <td align="center" width="140">
      <a href="https://www.facebook.com/t.wamid/"><img src="site/assets/supporters/trung-le.jpg" alt="Trung Lê" width="72" height="72" /></a><br />
      <a href="https://www.facebook.com/t.wamid/"><sub><b>Trung Lê</b></sub></a>
    </td>
    <td align="center" width="140">
      <a href="https://www.facebook.com/iamSadgb/"><img src="site/assets/supporters/duong-gia-bao.jpg" alt="Dương Gia Bảo" width="72" height="72" /></a><br />
      <a href="https://www.facebook.com/iamSadgb/"><sub><b>Dương Gia Bảo</b></sub></a>
    </td>
  </tr>
  <tr>
    <td align="center" width="140">
      <a href="https://www.facebook.com/tungtrene"><img src="site/assets/supporters/thanh-tung.jpg" alt="Thanh Tùng" width="72" height="72" /></a><br />
      <a href="https://www.facebook.com/tungtrene"><sub><b>Thanh Tùng</b></sub></a>
    </td>
    <td align="center" width="140">
      <img src="site/assets/supporters/anonymous.svg" alt="Vu Dinh Hoang" width="72" height="72" /><br />
      <sub><b>Vu Dinh Hoang</b></sub>
    </td>
  </tr>
  <tr>
    <td align="center" width="140">
      <img src="site/assets/supporters/anonymous.svg" alt="Vu Hoang Thanh" width="72" height="72" /><br />
      <sub><b>Vu Hoang Thanh</b></sub>
    </td>
    <td align="center" width="140">
      <img src="site/assets/supporters/anonymous.svg" alt="EditLab" width="72" height="72" /><br />
      <sub><b>EditLab</b></sub>
    </td>
  </tr>
  <tr>
    <td align="center" width="140">
      <img src="site/assets/supporters/anonymous.svg" alt="Ngo Quang Xo" width="72" height="72" /><br />
      <sub><b>Ngo Quang Xo</b></sub>
    </td>
    <td align="center" width="140">
      <img src="site/assets/supporters/anonymous.svg" alt="Nguyen Dinh Bac" width="72" height="72" /><br />
      <sub><b>Nguyen Dinh Bac</b></sub>
    </td>
  </tr>
  <tr>
    <td align="center" width="140">
      <img src="site/assets/supporters/anonymous.svg" alt="Pham Anh Thu" width="72" height="72" /><br />
      <sub><b>Pham Anh Thu</b></sub>
    </td>
  </tr>
</table>

Và xin gửi lời cảm ơn chân thành tới những người đã ủng hộ ẩn danh. Dù không để lại tên, sự đồng hành của bạn vẫn là động lực rất lớn để dự án tiếp tục phát triển. 💛
