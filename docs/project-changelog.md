# Changelog

## Chưa phát hành — Giao diện theo chuẩn SCCTLM_Vector

- **Thanh tab mới:** tab đang chọn giãn ra và hiện chữ trên pill màu riêng (Retouch xanh lá, Artboard xanh dương, Phối cảnh tím, Watermark cam, Khám phá xanh nhạt); tab khác chỉ còn icon cùng màu. Pill trượt theo tab, icon có hiệu ứng khi được chọn. Mở Ủng hộ thì các tab chia đều rãnh.
- **Màu:** nút chính đổi sang xanh `#44BA76` chữ xanh đậm; lựa chọn đang bật (chip, nhóm nút, công tắc) đổi sang xám sáng `#E4E4E2` thay vì trắng. Xanh thương hiệu `#15C671` chỉ còn ở chấm trạng thái.
- **Nhóm nút chọn một** (Artboard, Phối cảnh, Watermark) có pill trượt nảy nhẹ; chip thu nhỏ khi nhấn. Các nhóm Nơi tạo artboard, Mẫu điểm tụ, Ống kính và Canh chữ có icon `svg.seg-ic` 14 px nảy (`seg-kick`) mỗi lần đổi lựa chọn.
- **Picker màu, ống hút, slider & trạng thái tải:** rê chuột lên ô màu làm palette nghiêng và 4 chấm phồng lệch pha, nhấn xoay vào; ống hút chấm xuống và lặp khi đang hút. Thumb slider trắng 15 px có bóng và phóng nhẹ khi hover; thanh cuộn mảnh 4 px, `::selection` theo màu thương hiệu. Nút làm mới Phối cảnh và đọc lại EXIF xoay tròn khi chờ Photoshop; nút cập nhật lặp mũi tên thả xuống khi đang tải.
- **Đồng bộ toàn diện vòng 3 với SCCTLM_Vector (`std-v2`):**
  - `--select` đổi theo màu định danh của tab đang mở (`body[data-tab]` trên segmented pill, chip, switch, bảng màu), chữ luôn `#151515`; tab Ủng hộ giữ `#E4E4E2`.
  - Thu gọn `.panel-header` thành thanh ngang phẳng không khung card (logo 24 px, 3 nút icon 24 px không viền bo 6 px); `.panel-footer` thêm đường ngăn cách trên và hover dạng pill.
  - Thống nhất `var(--font-ui)` và 4 cỡ chữ `--fs-xs/sm/md/lg` trên toàn bộ `css/*.css` (không còn hardcode `"Segoe UI", Tahoma, sans-serif` hay cỡ lẻ `11.5px`/`12px`/`18px`).
  - Chuẩn hóa viền `var(--line)` và bo góc `--r-lg` (18 px) cho card, `--r-md` (8 px) cho thẻ Artboard, khung xem trước và hàng danh sách; switch bo tròn `999px`; `.ab-shape i` có nền nhẹ và tô xanh khi chọn; đồng bộ `.scctlm-foto-dialog` (nút chính `--commit`, viền lỗi `--err`), `.cp-mix-apply` và `.explore-red` cao `32px`, thanh cuộn `.cp-list` mảnh `4px`.
- **Toast thông báo:** chuyển dòng trạng thái `.panel-status` thành toast nổi `.panel-toast` ở đáy panel (tự nâng lên trên footer dính để không che nút chính), có viền trái theo loại (xanh/đỏ), nút đóng và chuyển động vào/ra 200 ms, không làm nhảy chiều cao panel.
- **Nút gọi Photoshop báo trạng thái ngay trên nút:** đang chạy (ánh sáng quét, icon chuyển động), xong (dấu tick), lỗi (rung, dấu X). Nút Tạo artboard, Tạo lưới, Vẽ watermark, Áp dụng watermark có icon.
- **Kích thước thống nhất:** ô nhập, chip 26 px; nút chính 32 px; tiêu đề nhóm 15 px; không còn chữ đậm 500 (Windows hiển thị thành chữ thường).
- **Giảm chuyển động:** bật "Show animations" = tắt trong Windows thì panel tắt mọi hiệu ứng, trạng thái cuối vẫn hiện đủ.
- **Nguồn gốc:** chuẩn thiết kế, thuật toán pill trượt và vòng đời nút chuyển thể từ SCCTLM_Vector (Apache-2.0); icon dựa trên Lucide (ISC). Ghi trong `NOTICE.md`.
- **Kiểm tra:** `tests/check-design-tokens.js` (token, không có weight 500, thứ tự nạp, markup tab, vòng đời nút với đồng hồ giả).

## Chưa phát hành — Tab Phối cảnh

- **Tab Phối cảnh** (sau Artboard): dựng hộp bằng cách kéo điểm hoặc chọn mẫu 1 / 2 / 3 điểm tụ, xem trước lưới trên ảnh đang mở, bấm **Tạo lưới** để vẽ nhóm layer `Lưới phối cảnh` (layer riêng cho hộp, chân trời và từng điểm tụ) phủ kín canvas. Điều khiển: cạnh trục (Tự do, Ngang 0°, Dọc 90°), ống kính (Thẳng, Góc rộng, Mắt cá), cạnh đứng 2 / 3 điểm, mật độ, màu, độ mờ; nền xem trước là ảnh đang mở (tắt được).
- **Cách hoạt động:** `js/perspective-geometry.js` tính mọi đường một lần cho cả xem trước lẫn bản vẽ; `jsx/perspective-draw.jsx` chỉ vẽ (mỗi nhóm đường là một work path tô một lần bằng `fillPath`, nên Foreground và công cụ của bạn không đổi). Chạy lại thì thay nhóm cũ; một Ctrl+Z gỡ hết; selection đang có được lưu rồi trả lại. Cần ảnh RGB; không nằm trong Trước / Sau.
- **Giới hạn:** kéo điểm chỉ trong panel (CEP không vẽ lớp tương tác lên canvas Photoshop). Ống kính Góc rộng / Mắt cá là phép bẻ cong xấp xỉ về thị giác, không mô phỏng ống kính thật. Ảnh nền xem trước chụp khi mở tab, đổi ảnh hoặc bấm ↻, không tự cập nhật khi bạn sửa ảnh.
- **Nguồn gốc:** hình học phối cảnh là toán công khai, mã và giao diện viết mới; không dùng mã hay giao diện của plugin khác.
- **Giao diện:** thanh tab chứa vừa năm tab ở 300 px (tab rộng theo nhãn, `width: auto`) thay vì chia đều và cắt chữ "Watermark".
- **Kiểm tra:** `tests/check-perspective-geometry.js`, `check-perspective-draw.js`, `check-perspective-markup.js` nằm trong `npm test`; `tests/photoshop-perspective-audit.jsx` chạy tay trong Photoshop (8/16-bit, một bước History, thay nhóm cũ, selection, ảnh lớn, ảnh thu nhỏ).

## v0.3.18 — Cài gọn hơn, đóng cổng gỡ lỗi, kiểm tra cập nhật nhẹ hơn

- **Không còn cài cổng gỡ lỗi 9004 cho người dùng:** `.debug` chỉ được chép khi cài từ git checkout (máy dev); bản zip phát hành không chứa nó (`.gitattributes`), bộ cài xoá nó khỏi bản cài cũ, và panel tự xoá nó trên máy không phải máy dev (có hiệu lực từ lần mở Photoshop sau).
- **Bộ cài chỉ chép file panel cần:** `index.html`, `style.css`, `loader.jsx`, `CSXS/ js/ jsx/ css/ img/ presets/` cùng `LICENSE` và `NOTICE.md`; dọn `tests/`, `docs/`, `.github/`, `README.md` do bản cài cũ chép vào.
- **Kiểm tra cập nhật im lặng nhớ kết quả 6 giờ** và hỏi lại GitHub bằng `If-None-Match`, nên nhiều máy chung một mạng không chạm giới hạn 60 lượt/giờ. Nút ⤓ vẫn luôn hỏi GitHub.
- **Nút Trước / Sau tự cập nhật** khi đổi ảnh, tạo/mở/đóng ảnh hay chọn bước History trong Photoshop, thay vì chờ panel được focus hoặc rê chuột. Kiểm thật trên Photoshop 23.2: mỗi thay đổi đúng một lần đọc trạng thái. Photoshop không báo Ctrl+Z, Ctrl+Shift+Z hay ẩn/hiện layer (đã thử cả đăng ký undoEvent, Shw, Hd), nên hai việc đó vẫn cập nhật khi quay lại panel.
- **Yêu cầu Photoshop ghi đúng thực tế:** Photoshop 2021 trở lên (đã kiểm thử 23.2); CSS của panel cần Chromium mới hơn bản có trong Photoshop CC 2015.
- **Nội bộ:** `index.html` có `<!DOCTYPE html>` (đo 758 phần tử ở cả 5 tab, vị trí và kích thước không đổi); bảng lệnh trong `js/panel.js` thay cho chuỗi toán tử ba ngôi (23 trường hợp sinh mã ExtendScript giống hệt); `npm test` chạy mọi `tests/check-*.js`.

## v0.3.17 — Trước / Sau cho biết đang xem ảnh gốc và nhớ qua lần mở lại file

- **Nút đổi thành đỏ "Ảnh gốc" khi layer retouch đang ẩn**, để không lưu nhầm ảnh chưa retouch. Trạng thái đọc thẳng từ Photoshop khi mở panel, sau mỗi lệnh, khi panel được focus và khi chuột đi vào panel; đổi ảnh hoặc Ctrl+Z ngay trong Photoshop có thể trễ đến lần đọc kế tiếp.
- **Nhớ layer của panel qua lần đóng/mở file PSD:** danh sách layer do panel tạo được ghi vào metadata XMP của ảnh (không thêm bước History). Một id chỉ được tin khi layer mang id đó còn đúng tên đã lưu, nên id bị dùng lại sau khi flatten hoặc ở file khác không bị nhận nhầm. File xuất ra (JPG, TIFF) mang theo metadata này.
- **Không bật lại layer bạn tự ẩn:** khung EXIF, watermark, artboard, Hàng loạt và Chữ / Logo chỉ hiện lại những layer do chính nút Trước / Sau ẩn; Hàng loạt và Chữ / Logo làm vậy cho mọi ảnh đang mở có layer bị ẩn. Bấm Trước / Sau khi bạn đã ẩn hết layer của panel thì hiện lại chúng.
- **Nhớ đủ khi bạn bật lại một layer rồi bấm tiếp:** các layer lần Trước trước đó đã ẩn vẫn được nhớ, nên lệnh gộp ảnh vẫn hiện lại chúng.
- **Nhẹ hơn:** trạng thái đọc theo từng layer của panel thay vì duyệt cả file; layer đã xoá rời khỏi danh sách.
- **Giới hạn:** Ctrl+Z việc ẩn/hiện của nút này làm panel quên layer nào do nút ẩn, nên hãy bấm lại nút thay vì hoàn tác. Layer tạo ngoài panel (chạy Action thủ công) không được tính.
- **Kiểm tra:** chạy thật trên Photoshop 23.2 (8-bit, 16-bit, hai ảnh mở cùng lúc, ảnh không có Background, lưu rồi mở lại PSD, layer tự ẩn, layer bị đổi tên) và trên panel thật (nút đỏ khi ẩn, về bình thường khi hiện).

## v0.3.16 — Nút Trước / Sau để so với ảnh gốc

- **Nút Trước / Sau** (tab Retouch, `jsx/before-after.jsx`): ẩn hoặc hiện mọi layer retouch do panel tạo để so với ảnh gốc. Mỗi lần bấm là một bước History. Layer bạn tự tạo hoặc tự ẩn giữ nguyên.
- **Cách nhận biết layer của panel:** panel so danh sách layer trước và sau mỗi lệnh tạo layer (Retouch, Action, preset, Mix màu), nên cả layer do Action tạo với tên không biết trước cũng được tính. Hàng loạt, Chữ / Logo, Brush và Mở ảnh RAW không ghi lại layer.
- **Không làm mất kết quả khi gộp ảnh:** khung EXIF, watermark, artboard, Hàng loạt và Chữ / Logo tự hiện lại layer đang ẩn trước khi chạy; Hàng loạt và Chữ / Logo làm vậy cho mọi ảnh đang mở, vì chúng gộp layer hiển thị.
- **Chạy lại công cụ khi đang ở trạng thái Trước:** layer ẩn được hiện lại trước, ảnh không bao giờ nửa ẩn nửa hiện.
- **Chưa có gì để so sánh:** hiện thông báo tiếng Việt thay vì lỗi.
- **Giới hạn:** panel chỉ nhớ layer trong lần mở Photoshop hiện tại; ảnh đóng rồi mở lại từ file, hoặc layer tạo ngoài panel (chạy Action thủ công), không được tính. Photoshop mặc định không cho Undo hoàn tác việc ẩn/hiện layer, nên nút bấm lại là cách quay về.
- **Kiểm tra:** chạy thật trên Photoshop 23.2 với ảnh 8-bit, 16-bit, ảnh không có Background và hai ảnh mở cùng lúc (`tests/photoshop-before-after-audit.jsx`), cùng lệnh thật `MLXG` và `mcwl` qua loader thật; `tests/check-before-after.js` kiểm đoạn bọc lệnh trong panel.

## v0.3.15 — Mở ảnh RAW để dùng preset màu

- **Vấn đề:** mở RAW trong Photoshop bật hộp thoại Camera Raw dạng modal, chưa có document nên panel không chạy được preset màu.
- **Nút Mở ảnh RAW** (nhóm Màu & Preset, `jsx/raw-open.jsx`): chọn file RAW rồi mở thẳng thành document 16-bit sRGB bằng `CameraRAWOpenOptions`, không hiện hộp thoại. Sau đó dùng preset màu và Mix như ảnh thường. Chỉnh sửa lưu cạnh file (sidecar `.xmp`) vẫn được đọc (`SELECTEDIMAGE`).
- **Chạy thử trên Photoshop 23.2 với `TUG06269.ARW` (bản sao tạm):** mở không modal; `fuji/001` đổi độ sáng trung bình 103.49 → 116.32, Mix `fuji/001:60,fuji/002:40` tạo đủ 2 nhóm. Sidecar chỉ có Exposure +2 làm độ sáng tăng 103.49 → 183.21, xác nhận Camera Raw đọc sidecar.
- **Giới hạn:** preset vẫn chạy như bộ lọc trên ảnh đã render, nên nhiệt độ màu Kelvin của preset bị bỏ qua giống ảnh JPG (`sanitizeAcrXmp`). Áp preset ngay ở bước chuyển đổi RAW cần sidecar (đã thử được, chưa làm).

## v0.3.14 — Rim Light chạy được trên Shape layer và tự thay Action cũ

- **Bộ Action cũ trên máy người dùng:** panel chỉ nạp bộ **Thumbnail action** khi Photoshop chưa có, nên máy đã nạp bản cũ vẫn chạy *YouTube Rim Light* 27 bước: Rim Light lần 2 dựng từ layer sai, nhóm mới không được đặt tên, nhóm cũ bị đổi tên và tô màu nhầm. Panel giờ đếm số bước của Action; đúng 27 bước (bản cũ) thì xoá bộ cũ, nạp lại từ `presets/` và dựng lại phím tắt. Action đã chỉnh sửa tay (số bước khác) được giữ nguyên.
- **Shape layer (vector):** trước đây bị chặn bằng câu báo lớp điều chỉnh, và nếu bỏ chặn thì Action dừng ở Gaussian Blur vì vùng chọn rỗng. Nút **Tạo Rim Light** giờ nhân bản Shape, rasterize bản sao (`<tên> (raster)`) rồi chạy trên bản sao; layer vector gốc giữ nguyên. Layer Fill thường vẫn bị từ chối. Đã chạy thử 17 Shape, 17 text, 16 layer ảnh trong cùng một file, đều tạo đúng nhóm.
- **Đánh dấu màu:** layer nguồn chưa có màu nhãn nay nhận cùng màu với nhóm Rim Light vừa tạo.
- **Phím tắt:** nhóm tạo bằng phím gán cho Action (vẫn tên `Rim Light`) được panel tự đặt tên, thu gọn và gắn màu sau vài giây (`$._ext_RIMCOLOR.adopt()`). Shape layer vẫn cần nút **Tạo Rim Light**.

## v0.3.13 — Rim Light không còn nhảy sang layer khác

- **Lỗi:** tạo Rim Light lần 2, lần 3 trong cùng file làm hiệu ứng rơi vào nhóm Rim Light cũ (Photoshop chọn layer `smudge` và mask `Rim Light` theo tên, mà tên đã trùng).
- **`Thumbnail_action.atn`:** *YouTube Rim Light* chọn `smudge` bằng thứ tự layer (một layer dưới `Color`) và nạp vùng chọn từ kênh tạm `rimsel` (lưu ở đầu Action, xoá ngay sau khi dùng) thay vì mask theo tên. Đã chạy thử 3 lần liên tiếp trên 3 layer, cả ba nhóm cho kết quả giống nhau. Máy đã nạp bộ cũ: xoá bộ **Thumbnail action** trong bảng Actions để panel nạp bản mới.
- **Hộp thoại "The command “Delete” is not currently available":** Action bắt đầu từ vùng trong suốt của lớp đang chọn, nên lớp trống, nhóm, lớp điều chỉnh, lớp nền hoặc lớp nằm trong chính nhóm Rim Light làm Photoshop dừng giữa chừng. Nút **Tạo Rim Light** giờ kiểm tra lớp đang chọn trước (`$._ext_RIMCOLOR.targetProblem()`) và báo bằng tiếng Việt cần chọn lớp nào, không chạy Action dở. Phím tắt gán cho Action chạy thẳng trong Photoshop nên không có bước kiểm tra này.
- **Thu gọn, đặt tên và đánh dấu màu:** sau khi nút **Tạo Rim Light** chạy xong, nhóm mới được thu gọn trong bảng Layers, đổi tên thành `Rim Light for <tên layer>` và gắn màu nhãn trùng màu nhãn của layer nguồn. Layer nguồn chưa có màu thì nhóm lấy màu xoay vòng đỏ, cam, vàng, lục, lam, tím (`$._ext_RIMCOLOR.finish()`). Panel nhận cả nhóm tên `Rim Light` lẫn `Rim Light for ...`. Phím tắt chạy thẳng Action nên không có bước này.
- **`jsx/rim-light-color.jsx`:** đổi màu và Cường độ nhắm nhóm Rim Light chứa layer đang chọn, không còn luôn lấy nhóm đầu tiên theo tên.

## v0.3.12 — Làm da chạy được trên Smart Object

- **Smart Object:** Glow, Detail và các bộ lọc Camera Raw trong nhóm Da giờ chạy trên layer Smart Object thay vì dừng báo lỗi.
- **Nội bộ:** tách script Son môi, Má hồng, Giảm đỏ thành các module bước (`jsx/skin-*-part-N.jsx`); thêm `tests/check-jsx-no-cep.js` chặn API CEP lọt vào lõi JSX và `tests/run-photoshop-smoke.ps1` để chạy kiểm tra nhanh trong Photoshop.

## v0.3.11 — Cài đặt tự động trên macOS, báo lỗi dễ hiểu, nút Chẩn đoán

- **Cài đặt tự động trên macOS:** `install/Cai-dat-SCCTLM_Foto.command` bật `PlayerDebugMode`, chép panel vào thư mục CEP và hỏi đổi tên bản cũ; `install/Go-cai-dat-SCCTLM_Foto.command` để gỡ. Chạy bằng `bash install/Cai-dat-SCCTLM_Foto.command`.

- **Lỗi bằng tiếng Việt, không phải đoạn mã:** mọi lỗi hiện cho người dùng (lệnh Photoshop, nạp lõi, cập nhật, mạng, đo/gỡ watermark, tải Khám phá, đặt cọ) đi qua `js/error-messages.js` và hiện thành câu kèm việc cần làm. Chuỗi thô (`SCCTLM_ERROR`, `File:`, `Line:`…) không còn hiện ra. `tests/check-no-raw-errors.js` quét `js/` và `jsx/` để chặn lỗi quay lại.
- **Ảnh không phải RGB:** các lệnh Da (Son môi, Highlight, Lông mi, Phủ phấn, Bóng mắt, Trắng da, Giảm đỏ) và nhóm Làm da/Trắng răng/Tẩy lông/Đánh khối/Tùy chỉnh/Hàng loạt/Làm mịn/Màu tổng/Màu da/Làm nét báo ngay "Ảnh đang ở chế độ màu X…, vào Image > Mode > RGB Color" trong panel thay vì hộp thoại Photoshop chặn script. Danh sách lệnh cần RGB nằm ở `js/color-mode-guard.js`; Hạt phim, Hào quang, Hạt thô, Chấm tự từ chối ảnh không phải RGB (đã chạy thử trên ảnh Gray/CMYK/Lab, không để lại layer dở) và cũng ra cùng kiểu thông báo.
- **Nút Chẩn đoán** ở chân panel: hiện phiên bản panel, Photoshop, hệ điều hành, trạng thái và thời gian nạp lõi, lỗi khi nạp và chi tiết kỹ thuật các lỗi gần đây; nút **Sao chép báo cáo**. Báo cáo ẩn tên người dùng trong đường dẫn và dùng được cả khi lõi không nạp.
- **Hộp thoại trong Photoshop:** lỗi đặt cọ ở Pen Pressure, Đánh khối và Trắng răng không còn hiện chuỗi lỗi thô của ExtendScript.

## v0.3.10 — Chữ/LOGO hàng loạt: thêm nút Đóng

- **Hộp thoại Thêm chữ/LOGO hàng loạt:** thêm nút **Đóng**; phím Esc cũng đóng hộp thoại. Đóng không chạy xử lý hàng loạt và không lưu thiết lập.

## v0.3.9 — Màu & Preset: trạng thái active và thay lớp màu

- **Trạng thái active:** preset vừa áp được đánh dấu trong danh sách Màu & Preset, cho cả chế độ thường và Mix màu; trạng thái "đang chọn" trong Mix vẫn là viền xanh, "đã áp" là nền xanh đậm.
- **Thay màu khi tắt Mix:** áp preset khác thay lớp màu đơn trước đó thay vì chồng thêm lớp mới.
- **Nút Áp dụng Mix:** nằm gọn trong khung nhóm (sửa khai báo `float: none` thiếu dấu `;` trong `style.css`), không còn đổi sang nền nâu, chữ xanh khi rê chuột.

## v0.3.8 — Biểu tượng panel SCCTLM

- **Biểu tượng panel:** biểu tượng của panel trong Photoshop (`img/icon-large.png`) đổi từ chữ "h" của plugin gốc sang logo SCCTLM. Cần tắt hẳn rồi mở lại Photoshop để thấy.
- **Gói cập nhật gọn hơn:** hai ảnh minh hoạ README (`readme-thumbnail.png`, `readme-toi-uu-anh.png`) chuyển sang `site/assets/`, không còn nằm trong gói cập nhật của panel.

## v0.3.7 — Báo lỗi nạp panel rõ hơn, đổi tên DR7 sang SCCTLM_Foto

- **Lỗi nạp panel:** lõi ExtendScript được nạp bằng đối tượng `File` và kiểm `exists` trước. Thiếu `loader.jsx` thì hộp thoại báo thẳng "thiếu file loader.jsx, hãy cài lại" thay vì `IOError: I/O error line 1`; lỗi đọc file kèm `File.error`.
- **Đổi tên DR7:** mã trạng thái trong hộp thoại lỗi (`DR7_ERROR` thành `SCCTLM_ERROR`…), tên bước History (Dodge & Burn, Local Smoother, Whiten Teeth, Remover, Sharpening, Surface Smoother, Tone Changer), tên nội bộ `$.dr7*` / `window.dr7*` thành `$.scctlmFoto*` / `window.scctlmFoto*`, class CSS `.dr7-dialog*` thành `.scctlm-foto-dialog*`, biến môi trường `DR7_*` của bộ cài thành `SCCTLM_FOTO_*`.
- **File trạng thái cập nhật:** `.dr7-version.json`, `.dr7-update.json`, `.dr7-update/`, `.dr7-dev-source` đổi thành `.scctlm-foto-*`. Lần cập nhật đầu tiên lên bản này tải lại toàn bộ file một lần; máy dev chạy lại bộ cài để bật đồng bộ ↻.
- **Giữ nguyên để không mất dữ liệu:** khoá localStorage (`dr7.frame.presets`, `dr7ActionShortcuts`, `dr7ArtboardFavorites`, `dr7ReservedKeys`, `dr7ShortcutKey`, `dr7.explore.playlist`), tên preset trong `.tpl` (`DR7 Soft Brush`, `DR7 Eyedropper`, `DR7 Dodge & Burn`), action `DR7 Liquify CC2014 FIX`, bộ phím tắt cũ `MHK DR7` và thư mục cài cũ `DR7`.

## v0.3.6 — Thêm QR Techcombank

- **Ủng hộ:** tab Ủng hộ trong panel, trang web và README có thêm mã QR Techcombank bên cạnh TPBank.

## v0.3.5 — Artboard, Watermark gọn hơn khi mở

- **Artboard:** mở panel chỉ thấy nhóm Hay dùng và Thiết lập; Album, YouTube, Tùy chỉnh thu gọn sẵn (tìm kiếm hoặc chọn chip lọc thì tự mở).
- **Watermark:** các phần Nội dung chữ, Kiểu chữ, Khung, Logo, Preset đã lưu thu gọn sẵn; Mẫu gốc Xiaomi Leica vẫn mở.

## v0.3.4 — Giao diện dễ đọc, dễ dùng bằng bàn phím

- **Focus bàn phím:** nhấn Tab hiện vòng focus xanh ở nút, ô nhập và ô chọn (trước đây không có viền nào). Chuột vẫn không hiện viền.
- **Chữ:** mọi chữ nhỏ hơn 11px trong panel nay là 11px (badge 10px).
- **Đang chạy lệnh:** khi lệnh Photoshop đang chạy, các nút mờ đi và không bấm được để tránh bấm đúp.
- **Header:** nút Ủng hộ chuyển thành biểu tượng trái tim trên header; số phiên bản hiện trọn vẹn ở dòng phụ.
- **Artboard, Watermark:** nút "Tạo artboard" và "Áp dụng watermark" dính ở đáy panel, luôn thấy khi cuộn.
- **Chi tiết nhỏ:** thay ký tự ▶ và ↗ trong nút bằng icon; rút gọn tiêu đề và placeholder tab Watermark; "Trắng răng" viết thường chữ r.

## v0.3.3 — Thanh trượt gõ số, sao Hay dùng ở tab Artboard

- **Thanh trượt:** bấm vào con số bên phải thanh trượt (Cỡ, Cứng, Độ sáng, độ mờ trong Mix màu) để gõ đúng giá trị; Enter áp dụng, Esc hủy, ↑/↓ chỉnh ±1 (Shift: ±10).
- **Artboard:** mỗi thẻ khổ có nút sao; thẻ gắn sao được thêm vào nhóm **Hay dùng** ở trên cùng và nhớ lại giữa các lần mở panel.
- **Giao diện:** bỏ viền outline khi focus ở mọi phần tử trong panel.

## v0.3.2 — Sửa watermark: cỡ chữ và chữ tràn khung

- **Cỡ chữ:** chữ watermark (cả hai chế độ) giờ đúng cỡ pixel ở mọi độ phân giải. Trước đây ảnh 300 dpi bị chữ to gấp khoảng 4 lần, tràn lên ảnh và dính sát nhau (Photoshop đọc cỡ chữ theo point dù đã chọn đơn vị pixel).
- **Chữ dài:** chế độ Tự tạo tự thu nhỏ dòng chữ khi rộng hơn khung ảnh, thay vì tràn ra ngoài.

## v0.3.1 — Tab Watermark: mẫu gốc Xiaomi Leica, gỡ và vẽ lại

- **Chế độ:** tab Watermark có hai chế độ — **Mẫu gốc** (54 mẫu Xiaomi Leica, mặc định) và **Tự tạo** (viền, logo, dòng thông số như trước). Phần "Preset đã lưu" thuộc chế độ Tự tạo.
- **Mẫu gốc:** thêm ô **ISO** (bỏ trống thì lấy từ EXIF; thẻ ISOSpeed / RecommendedExposureIndex được dùng khi máy không ghi ISO chuẩn), logo hãng **Tùy chỉnh** (thay logo bằng tên máy, font LG1056), tên mẫu bỏ hậu tố mã, nền chỉ hiện khi mẫu có từ 2 lựa chọn trở lên, ảnh xem trước cao hơn, nhóm "Xiaomi 18 Pro Max" đổi tên đúng.
- **Font:** mẫu dùng đúng font của app — MiSans (tự chọn khi đã cài và ô Font còn là Arial), LG1056 và Oxanium; thiếu font thì dùng font đang chọn và báo tên font còn thiếu. `scripts/install-watermark-fonts.ps1` cài các font trong thư mục `fonts/` (không đưa vào git) cho người dùng hiện tại, không cần quyền admin; cần khởi động lại Photoshop để nhận font.
- **Gỡ và vẽ lại:** ảnh đã có watermark mẫu gốc thì bấm **Vẽ** sẽ hỏi có gỡ watermark cũ rồi vẽ lại không. Gỡ = xoá nhóm `Watermark` và cắt canvas về đúng khung ảnh gốc (một mục History "Gỡ watermark"). Nhận biết bằng layer rỗng `wm-meta:…` trong nhóm, nên chỉ áp dụng cho watermark vẽ từ bản này trở đi và khi canvas chưa đổi kích thước.
- **Logo hãng:** thêm hơn 40 logo vào `img/logos/` (Apple, Asus, Hasselblad, Kodak, LG, Meizu, Nokia, Sigma, Zeiss…).
- **Khác:** danh sách font được nhớ trong phiên làm việc của panel; focus ô nhập chỉ đổi màu viền.
- Tab **Watermark** (trước là Khung ảnh): đọc EXIF của ảnh đang mở rồi vẽ khung kèm chữ kiểu "Shot on **iPhone 15 Pro Max** Apple / 121mm f/2.8 1/40s ISO1250". Một lần Ctrl+Z hoàn tác cả khung; tài liệu có artboard bị từ chối.
- **Chữ:** sửa tay được (ảnh đã Export for Web thường mất EXIF); tick chọn thông số (tiêu cự quy đổi 35mm, khẩu độ, tốc độ, ISO, ống kính, ngày chụp), dấu ngăn cách, dòng thêm (tác giả, địa điểm).
- **Kiểu chữ:** font bất kỳ của Photoshop (bản đậm tự tìm theo họ font), cỡ chữ và giãn dòng 50–200%, canh trái/giữa/phải, màu chữ chính/phụ.
- **Khung:** 3 kiểu — viền + dải chữ dưới, Polaroid (dải dưới dày), chữ đè lên ảnh; viền 1–20% cạnh ngắn; nền Trắng/Xám/Đen/tuỳ chỉnh (có hút màu từ ảnh); đầu ra giữ layer hoặc gộp phẳng.
- **Bo góc và logo:** bo góc ảnh 0–5% cạnh ngắn (không áp dụng cho kiểu chữ đè); logo PNG/JPG/SVG đặt bên trái chữ, cao bằng khối chữ (tối đa 25% bề rộng), chữ tự dịch để cả cụm vẫn đúng canh trái/giữa/phải.
- **Xem trước và mẫu:** khung xem trước gần đúng ngay trong panel (dựng từ chính spec gửi Photoshop); lưu tối đa 20 mẫu kiểu khung/chữ/màu vào localStorage rồi nạp lại bằng một lần chọn.
- **Mẫu gốc Xiaomi Leica (54 mẫu):** vẽ đúng bố cục của app 徕卡一瞬 — nhóm Leica (13), Xiaomi 17 Ultra by Leica (30) và 17 Ultra/18 Pro Max (11). Dữ liệu là chính các `config.json` của app (cây Layout / TextView / ImageView) được chuyển bằng `scripts/build-watermark-templates.py` thành `js/wm-templates-data.js` + `img/wm/` (30 ảnh PNG dùng chung). `js/wm-layout.js` là bản port của bộ render gốc: tính kích thước và vị trí từng phần tử rồi `jsx/wm-draw.jsx` vẽ thành layer (nền, logo, chữ, khung bo, chữ dọc xoay 90/270°). Độ rộng chữ do Photoshop đo bằng font thật (`jsx/wm-measure.jsx`). Chữ lấy từ EXIF (tên máy, thông số, ngày giờ, GPS) và sửa được; chọn được bố cục (dải trái/phải, vị trí 9 ô), nền đặc và hãng (Xiaomi/Redmi/POCO). `tests/check-wm-layout.js` so kết quả với bộ render gốc cho cả 54 mẫu (kích thước và vị trí ảnh khớp từng pixel). Chưa hỗ trợ: nền mờ/gradient/họa tiết, bóng chữ, đồng hồ/ngày dạng widget có biểu tượng tuỳ chỉnh, avatar. Nên cài font MiSans (có trong gói gốc) để độ rộng chữ đúng như app.
- **Kiểu có sẵn (Hasselblad):** 3 mẫu, 26 logo hãng đi kèm trong `img/logos/`; vị trí logo bên trái chữ, phía trên chữ, mép phải hoặc **hai cột**.
- File mới: `js/exif-frame-templates.js`, `img/logos/`, `js/exif-frame-fields.js`, `js/exif-frame-layout.js`, `js/exif-frame-compose.js`, `js/exif-frame-presets.js`, `js/exif-frame-fonts.js`, `js/exif-frame-form.js`, `js/exif-frame-preview.js`, `js/exif-frame-tab.js`, `jsx/exif-frame.jsx`, `jsx/exif-frame-decor.jsx`, `css/exif-frame.css`, `tests/check-exif-frame.js`. Kế hoạch: `plans/261027-2137-exif-frame-tab.md`.

## v0.3.0 — Leica: thay Hasselblad bằng 7 màu MHK

- Bộ **Leica** bỏ 5 màu Hasselblad (01–04, Classic) và thêm 7 màu MHK: Hàn Mặc, Lưu Niên, Thanh Nguyệt, Thiều Hoa, Ti Trúc, Trúc Kính, Xích Hà. Bộ Leica giờ có 9 màu.

## v0.2.3 — Đính kèm file zip cài đặt vào GitHub Release

- Mỗi bản phát hành giờ kèm `SCCTLM_Foto-vX.Y.Z.zip` (`git archive` của tag) để cài thủ công; GitHub đếm lượt tải của file này (`download_count`). Bộ cập nhật trong panel vẫn đọc file thô nên không làm tăng số đếm. File: `.github/workflows/release.yml`, `docs/deployment-guide.md`.

## v0.2.2 — Trắng Răng, Đánh khối, Màu tổng, Làm mịn da viết lại theo clean-room

- **Trắng Răng (WT)** được viết lại từ đặc tả hành vi (`docs/clean-room/specs/wt.md`) thành `jsx/white-teeth.jsx` và `jsx/white-teeth-dialog.jsx`; `jsx/wt.jsx` (mã gốc đã decompile) bị xoá. Đối chứng trong Photoshop 23.2.0: cây layer và histogram khớp mốc `tests/baselines/wt.before.json`; đáp ứng Curves lệch tối đa 1 mức, Hue/Saturation tối đa 3 mức trên 89 ô mẫu. Hộp thoại có thêm ghi nhớ "Không hiện lại cửa sổ này" (tuỳ chọn lưu bằng `app.putCustomOptions`, chưa được đặc tả xác nhận).
- **Đánh khối (DB)** viết lại từ `docs/clean-room/specs/db.md` thành `jsx/dodge-burn.jsx`, `jsx/dodge-burn-layers.jsx`, `jsx/dodge-burn-dialog.jsx`; `jsx/db.jsx` bị xoá. Đối chứng trong Photoshop 23.2.0: cây layer và histogram khớp `db.before.json`; 6 tổ hợp tuỳ chọn cho đúng cây layer của đặc tả; đường cong Dodge/Burn/Tăng tương phản lệch tối đa 1 mức (ngưỡng ±2); Enter cho cấu hình mặc định, Esc không tạo layer và giữ vùng chọn, mỗi lần chạy thêm đúng 1 mục History. Chưa kiểm tra: tuỳ chọn đặt cọ, rê chuột đổi chữ trợ giúp, thứ tự Tab.
- **Màu tổng (BTNPFSD2)** viết lại tương tự từ `docs/clean-room/specs/btnpfsd2.md` thành `jsx/tone-group.jsx` + `jsx/tone-group-masks.jsx` (không đặt tên `skin-*`, vì mẫu `jsx/skin-*.jsx` trong `NOTICE.md` / `PROCESS.md` là mã có nguồn gốc từ plugin gốc); `jsx/pfsd2.jsx` bị xoá. Đối chứng trong Photoshop 23.2.0: cây layer và histogram khớp `btnpfsd2.before.json`; ảnh tổng hợp sau khi mở mask nhóm lệch tối đa 4 mức so với bảng 64 màu (ngưỡng ±6); 1 mục History `SCCTLM_Foto Màu tổng`, vùng chọn bị bỏ, công cụ không đổi, CMYK không tạo layer.
- **Làm mịn da (LS)** viết lại từ `docs/clean-room/specs/ls.md` thành `jsx/local-smoother.jsx`, `jsx/local-smoother-layers.jsx`, `jsx/local-smoother-dialog.jsx`; `jsx/ls.jsx` bị xoá. Thuật toán gốc không đo được từ ngoài nên bản mới là xấp xỉ (nguồn − Gaussian(chi tiết) + Gaussian(làm mịn), có trọng số bảo vệ nét mảnh), không khớp từng điểm ảnh. Đối chứng trong Photoshop 23.2.0: cây layer và histogram khớp `ls.before.json` (`--max-histogram 0.8`); lưới `samples` lệch trung bình 0,79 / 1,41 / 0,62 mức (ngưỡng 1,5), tối đa 3 / 11 / 4 (ngưỡng 20); sọc 64 px ở cấu hình mặc định giảm còn biên độ 11 (đặc tả 8 đến 16); 1 mục History `DR7 Local Smoother`. Chưa khớp: mép mềm ngoài vùng chọn ngắn hơn bản gốc (khoảng 1 mức ở cách 4 px so với 3); bỏ ô "Xem trước" của đặc tả vì chưa có xem trước thật (đặc tả đo kết quả như nhau khi bật hay tắt); layer ẩn, group, mask, smart object, CMYK chưa kiểm.
- **Sửa sau review:** `loader.jsx` bỏ qua `db.jsx`, `ls.jsx`, `pfsd2.jsx`, `wt.jsx` nếu còn sót trong thư mục cài (bản gốc nạp sau bản viết lại theo thứ tự tên và đè `$._ext_<LỆNH>`). Làm mịn da nhận layer bằng id thay vì đổi tên tạm (đổi tên Background làm mất Background), lấy layer dự phòng từ đầu tài liệu, và với layer rỗng thì dùng bản sao làm phẳng vì Stamp Visible đổ ảnh vào chính layer rỗng đó; không gọi `move` khi layer đã đúng chỗ (trong group báo "Internal error"). Trắng Răng chỉ đặt cọ khi checkbox bật, và nhớ lựa chọn này cùng "Không hiện lại"; lỗi đặt cọ (cả Trắng Răng lẫn Đánh khối) được báo thay vì bỏ qua, và các `catch` rỗng quanh bỏ chọn / đổi kênh / feather được gỡ vì Photoshop không ném lỗi ở đó. Màu tổng đóng tài liệu tạm `luma-work` khi tạo mask lỗi. Đã kiểm trong Photoshop 23.2.0 trên tài liệu tạm: ảnh một lớp Background, layer rỗng/có pixel trong group, lỗi tạo mask, ghi nhớ hộp thoại WT.
- **Bộ đo clean-room dùng chung:** `tests/photoshop-baseline-record.jsx` gọi được nút ext (`$._ext_<LỆNH>.run()`) và ghi lưới `samples`; `tests/record-baseline-with-dialogs.ps1` tự nhấn phím cho hộp thoại (chỉ nhận tên lệnh / tên mốc dạng chữ-số); `tests/compare-baselines.js --samples` kiểm lưới `samples`. Trên LS: ghi mốc mất 141 giây, khớp `ls.after.json`.

## v0.2.1 — Đổi Extension Id

- **Extension Id** đổi từ `com.retouchpanel.*` sang `com.scctlm.foto.bundle` / `com.scctlm.foto.panel` (`CSXS/manifest.xml`, `.debug`). Updater, `scripts/release-lib.js` và test nhận cả Id cũ lẫn mới. Sau khi cập nhật lên bản này **phải khởi động lại Photoshop**; panel có thể mất vị trí trong workspace. Đã kiểm chứng live trong Photoshop 23.2.0: panel hiện một lần với Id mới, không lỗi nạp.

## v0.2.0 — Cập nhật có chữ ký, gỡ cài đặt, thông báo giới hạn GitHub

- **Gỡ cài đặt**: thêm `install/Go-cai-dat-SCCTLM_Foto.bat`. Script hỏi trước khi xoá thư mục cài (kể cả thư mục cũ `DR7` / `DR7.disabled` nếu manifest đúng Id `com.retouchpanel.panel`), và hỏi riêng có tắt `PlayerDebugMode` cho CSXS.4–15 không. README có mục Gỡ cài đặt (Windows, macOS) và ghi rõ `PlayerDebugMode` áp dụng cho mọi extension chưa ký.
- **Cập nhật**: GitHub trả 403/429 (giới hạn 60 lượt/giờ mỗi IP khi chưa đăng nhập) thì panel báo "GitHub tạm giới hạn lượt kiểm tra từ mạng này, hãy thử lại sau ít phút." thay vì mã lỗi thô.
- **Cập nhật có chữ ký**: bản phát hành kèm `release-manifest.json` (SHA-512 từng file runtime) và `release-manifest.json.sig` (Ed25519). Panel kiểm chữ ký bằng khoá công khai trong `js/release-keys.js` (tweetnacl vendor tại `js/vendor/`, vì Chromium của CEP không có Ed25519 trong WebCrypto), băm từng file tải về và chỉ ghi khi tất cả khớp; không còn gọi GitHub `git/trees` (mỗi lần kiểm tra/cập nhật chỉ 1 lượt API). Từ chối bản không mới hơn bản đang cài (chặn hạ cấp), manifest ký cho phiên bản khác tag, hoặc `minVersion` cao hơn bản đang cài. Bản ghi `.dr7-version.json` giờ lưu `{ sha512, mtime }`; lần đầu từ bản ghi cũ (git sha) panel băm file đang cài một lần (~4 giây cho ~20 MB) thay vì tải lại. Công cụ cho người phát hành: `scripts/release-keygen.js`, `release-sign.js`, `release-verify.js` (CI chạy verify trước khi tạo Release). Người dùng ở 0.1.9 trở xuống vẫn dùng updater cũ, không kiểm chữ ký. File: `js/github-updater.js`, `js/release-manifest-verifier.js`, `js/release-keys.js`, `js/vendor/tweetnacl.min.js`, `scripts/`, `.github/workflows/release.yml`, `tests/check-release-manifest.js`.
- **Cập nhật an toàn khi lỗi**: file tải về được ghi vào `.dr7-update/` và đọc lại kiểm SHA-512, rồi chuyển vào chỗ thật theo journal `.dr7-update.json` (`journalVersion: 1`, định dạng đóng băng). `index.html`, `js/github-updater.js`, các module kiểm chữ ký và `CSXS/manifest.xml` chuyển sau cùng. `dr7Staging.recover()` chạy đồng bộ trong `js/panel.js` ngay trước khi nạp `loader.jsx`: hoàn tất việc chuyển còn dở (và nạp lại panel một lần nếu mã panel đổi), hoặc huỷ sạch nếu journal hỏng/lạ/file tạm sai hash và báo cập nhật lại. Đo trong Photoshop: `cep.fs.rename` không ghi đè file có sẵn (kể cả đích chỉ-đọc), `deleteFile` không xoá được thư mục hay file chỉ-đọc (nên chmod trước, và thư mục `.dr7-update/` còn lại rỗng). Bộ cài `.bat`, `watch-plugin.js` và `dev-source-sync.js` dọn journal/thư mục tạm cùng chỗ xoá `.dr7-version.json`. File: `js/update-staging-journal.js`, `js/github-updater.js`, `js/panel.js`, `js/release-manifest-verifier.js` (thêm `sha512Sync`), `tests/check-github-updater.js`.
- **Đo thời gian nạp lõi**: `loader.jsx` lưu `$.dr7LoadTimes` (ms từng file) và `$.dr7LoadTotalMs`. Nạp lại 5 lần trong Photoshop: 148–183 ms tổng, `4.jsxbin` chiếm 73–103 ms, mỗi file `jsx/*.jsx` còn lại ≤ 9 ms; chưa cần lazy-load.
- **Khung clean-room cho các module jsx/ gốc**: `docs/clean-room/` (quy trình hai bên đặc tả/cài đặt, mẫu đặc tả, nhật ký), `tests/photoshop-baseline-record.jsx` ghi cây layer và histogram của một lệnh trên 3 ảnh tổng hợp, `tests/compare-baselines.js` so hai lần ghi (cấu trúc layer + ngưỡng histogram), `tests/photoshop-command-inventory.jsx` liệt kê lệnh đã đăng ký. Chưa viết lại module nào.
- **Nguồn gốc & bản quyền**: thêm `LICENSE` (All rights reserved, chỉ cho phần mã do hongducdev viết) và `NOTICE.md` phân loại file theo 4 nhóm: tự viết, thư viện bên thứ ba, mã có nguồn gốc từ plugin gốc (không thuộc `LICENSE`), chưa phân loại. README có mục Nguồn gốc & bản quyền.
- **Sửa nhỏ**: README không còn ghi "không gửi dữ liệu qua mạng" (panel có kết nối GitHub và YouTube, nhưng không gửi ảnh hay dữ liệu cá nhân); bộ cài in đúng "CSXS.4 - CSXS.15"; manifest `<Author>` là `SCCTLM` (thay đổi manifest nên lần lên 0.2.0 cần khởi động lại Photoshop).

## v0.1.9 — Nút Tạo Brush / Rim Light kèm phím tắt, QR ủng hộ

- **Phím tắt gắn thẳng vào Thumbnail action**: không còn Action `▶ … (Thumbnail action)` trùng trong bộ SCCTLM_Foto; panel nạp lại bộ Thumbnail action từ `presets/` kèm phím (chỉnh sửa tay trong bộ này mất khi đổi phím). Bản trước gán theo cách cũ được tự chuyển khi mở panel.
- **Phím tắt trùng**: gán phím đang được dùng (Action khác của panel, phím mặc định của Photoshop, phím đã đánh dấu) thì hiện popup **Ghi đè** / **Không gán** thay vì báo lỗi; phím Action khác của bạn tự gắn trong Photoshop vẫn không kiểm được.
- **Nút Tạo Brush / Tạo Rim Light** + ô phím tắt cạnh nút: chạy Action *Stroke Brush Path* / *YouTube Rim Light* của bộ Thumbnail action, tự nạp bộ nếu Photoshop chưa có. Nhóm Rim Light luôn hiện (phần màu vẫn ẩn khi ảnh chưa có Rim Light). Bỏ nhóm **Action** (nút nạp `.atn`, nút nhập file, danh sách chọn Action, nút khoá phím); phím tắt chỉ gán qua ô cạnh nút Tạo.
- **`Thumbnail_action.atn`**: bỏ phím F5 gắn sẵn ở *Stroke Brush Path* (phím gắn sẵn thắng phím panel gán, nên F5 gán cho Action khác không chạy); tắt bước 1 của *YouTube Rim Light* (chọn layer theo ID lúc ghi → hỏi "The command Select is not currently available"), Action chạy trên layer đang chọn. Máy đã nạp bộ cũ: xoá bộ **Thumbnail action** trong bảng Actions, panel tự nạp bản mới và dựng lại phím ở lần bấm Tạo kế tiếp.
- **Tab Ủng hộ**: thêm mã QR TPBank cùng tên và số tài khoản.
- **Nút hút màu** (Rim Light, Brush Lab): không còn tự lấy màu Foreground. Bấm nút thì Photoshop chuyển sang công cụ Eyedropper, bấm vào ảnh để lấy màu rồi công cụ cũ được trả lại; bấm nút lần nữa hoặc chọn công cụ khác để huỷ. File: `js/eyedropper-picker.js`, `jsx/eyedropper-tool.jsx`.

## v0.1.8 — Đánh dấu phím dùng ngoài panel, hộp thoại chung, tách mã Da

- **Phím tắt Action**: thêm nút khoá cạnh nút bàn phím để đánh dấu phím bạn đã gán trực tiếp trong Photoshop; panel chặn gán phím đó cho Action khác (ấn lại phím đã đánh dấu để bỏ). File: `js/shortcut-reserved-keys.js`, `js/shortcut-key-capture.js`.
- **Hộp thoại chung** (`js/dialog.js`): lỗi từ Photoshop, hỏi cập nhật và thông báo phím dùng cùng một kiểu hộp thoại thay cho `alert`/`confirm` của trình duyệt.
- **Cấu trúc mã**: tách `jsx/main.jsx` (2.428 dòng) thành `main.jsx` (bọc `$.dr7SkinStep`, bảng lệnh Da) và 8 file `jsx/skin-*.jsx`, mỗi lệnh Da một file, di chuyển nguyên văn. Mỗi file tự đăng ký vào `$.dr7SkinFns`; `loader.jsx` dựng bảng lệnh sau khi nạp xong và báo lỗi nạp nếu thiếu file. Hành vi các lệnh không đổi (đã đối chứng cây layer và histogram trong Photoshop 2022).
- **Kiểm thử/CI**: thêm GitHub Actions chạy `tests/check-*.js` và tạo release từ tag; test ExtendScript chỉ ASCII; `check-live-reload` bỏ qua khi không có Photoshop (`DR7_LIVE=1` để chạy).

## v0.1.7 — Báo lỗi khi trùng phím tắt Action

- **Phím tắt Action**: gán phím đã dùng cho Action khác giờ hiện popup nêu đúng phím bị trùng và Action/bộ đang giữ phím đó, không còn tự lấy lại phím; nút trong popup dạng viên thuốc. File: `js/shortcut-key-capture.js`, `css/layout.css`.

## v0.1.6 — Sửa lỗi cập nhật không ghi được manifest

- Cập nhật từ GitHub: khi ghi file báo `ERR_CANT_WRITE` (vd `CSXS/manifest.xml` đang chỉ-đọc), updater bỏ cờ chỉ-đọc bằng `cep.fs.chmod` rồi ghi lại một lần; thông báo lỗi giờ kèm tên mã (`lỗi 6 ERR_CANT_WRITE`), kể cả lỗi tạo thư mục. File: `js/github-updater.js`.

## v0.1.5 — Màu cọ cho Brush Lab và Album Facebook MHK

- **Brush Lab**: thêm ô màu dạng viên thuốc (icon bảng màu căn trái), mã hex, hút màu Foreground, 9 màu mẫu và thanh **Độ sáng**. Chọn màu là đặt Foreground của Photoshop, Độ sáng là Opacity của cọ; cả hai là thứ action *Stroke Brush Path* dùng để tô nét, và được đọc lại khi quay lại panel.
- **Rim Light** đổi sang cùng kiểu viên thuốc, dùng chung CSS với Brush Lab.
- File: `js/brush-color-controls.js` (mới), `jsx/brush-size-hardness.jsx` (`getColor` / `setColor` / `getOpacity` / `setOpacity`), `js/rim-color-controls.js`, `css/layout.css`.

### Album Facebook MHK trong tab Artboard

- Thêm 27 mẫu album Facebook (01A–11B, 121 artboard) thay cho 4 mẫu "Bộ nhiều ảnh": tọa độ tuyệt đối, ghép sát, ảnh bổ sung (06+) tách bên phải; thẻ hiện mã, số ảnh, khối ghép, ô bổ sung tô tím.
- Tên artboard như PSD của gói: `NN_Anh_WxH[_Bo-sung]` (thêm tiền tố `<mã>_` khi chọn nhiều mẫu hoặc dùng File hiện tại); tên bộ gợi ý `MHK_FB_<mã>`. Mỗi artboard album có thêm lớp trống "ĐẶT ẢNH / THIẾT KẾ TẠI ĐÂY"; lớp nền đổi tên "NỀN TRẮNG" / "NỀN ĐEN". Chip lọc **Album**; thẻ album hiện "5 ô đầu + N bổ sung" và kích thước khối ghép.
- Chỉ chọn một mẫu mỗi lần (bấm lại để bỏ chọn); bỏ nhóm và chip Facebook (Bài ngang, Cover Trang, Cover Nhóm); thứ tự nhóm: Hay dùng, Album, YouTube, Tùy chỉnh.
- Nút Tạo bị khóa và báo rõ khi chọn quá 40 artboard.
- Lớp ẩn "HƯỚNG DẪN" của gói chưa làm: Photoshop chỉ cho đổi lớp thành chữ (`layer.kind = TEXT`) trong artboard đầu tiên, các artboard sau báo "The layer cannot contain text".
- File: `js/artboard-facebook-album-presets.js`; sửa `js/artboard-layout.js`, `js/artboard-tab.js`, `css/artboard.css`; test đối chiếu `tests/fixtures/facebook-album-layouts.json` (parse từ danh sách của gói).

## v0.1.4 — Bộ màu MHK và Mix màu

- Nhóm **Màu & Preset** có 6 bộ màu dạng thẻ icon (Fuji 71, Dazz 34, Kodak 12, Leica 9, Ricoh 7, Hồng Kông 34 màu); bấm thẻ để xem các màu nhỏ bên dưới, bấm 1 màu là áp ngay (100%) thành layer `Color <bộ> <số>`.
- **Mix màu**: bật công tắc, chọn tối đa 4 màu, mỗi màu có thanh độ mờ riêng; "Áp dụng Mix" tạo mỗi màu 1 layer (mỗi layer render từ ảnh gốc) rồi hạ opacity để pha thành màu mới.
- **Look LUT**: bộ lọc Camera Raw bỏ qua bảng Look (`crs:RGBTable`) nên trước đây nhiều màu áp xong không đổi. `_dev/tools/xmp-rgbtable-to-cube.js` giải mã bảng theo định dạng DNG SDK và `build-color-presets.js` ghi ra `presets/colors/<nhóm>/NNN.icc` (ICC device-link). `jsx/color-mix.jsx` áp bằng lớp Color Lookup đặt trên Smart Object (không gộp xuống pixel), cả nhóm gói trong một group `Color <bộ> NNN`; ảnh tách nền không còn bị nền đen và vẫn mở lại Camera Raw để chỉnh. Look gốc của Adobe ("Camera Canon…") lấy bảng từ `Camera Raw.8bi` qua `_dev/tools/extract-stock-look-tables.js`; preset "Bản 2" (Stubbed) mượn bảng của preset anh em cùng UUID. Cả 165 màu đều đổi màu khi áp.
- Dữ liệu: `presets/colors/<bộ>/NNN.xmp` + `presets/colors/manifest.json` (id ASCII, tên tiếng Việt), icon `img/colors/*.svg`; sinh lại bằng `node _dev/tools/build-color-presets.js "<thư mục bộ màu>" "<thư mục icon>"`.
- File: `js/color-presets.js` (giao diện), `css/color-presets.css`, `jsx/color-mix.jsx` (`$.dr7ApplyColorMix`, cầu nối `dr7ApplyColorMix` trong `js/panel.js`).

## v0.1.3 — Tab Artboard và Brush Lab

- Nhóm **Cọ vẽ** đổi tên thành **Brush Lab**; tiêu đề nhóm không còn in hoa toàn bộ.
- Tab **Artboard** ("Tạo artboard"): tìm khổ, chip lọc Tất cả/Facebook/YouTube/Tùy chỉnh, chọn nhiều thẻ khổ (Hay dùng, Facebook,
  YouTube, Bộ nhiều ảnh, khổ tùy chỉnh), thiết lập Tài liệu mới / File hiện tại, tên bộ, khoảng cách, nền, guide vùng an toàn
  (lề 5%). Nút "Tạo N artboard" xếp các mẫu chồng dọc, mỗi mẫu xếp ngang theo hàng, cách nhau `gap` px.
- File hiện tại: nếu chưa có artboard thì nội dung cũ được gói vào artboard "Tài liệu gốc", artboard mới nối bên phải; cả lệnh là một bước History.
- Nền trắng/đen là lớp màu "Nền" nằm trong artboard (Photoshop không cho đặt nền artboard qua script); "Trong suốt" không thêm lớp.
- File: `js/artboard-layout.js` (dữ liệu + xếp + kiểm tra spec), `js/artboard-tab.js` (giao diện), `css/artboard.css`,
  `jsx/artboard-create.jsx` (lệnh `$._ext_ARTBOARD`); kiểm tra bằng `tests/check-artboard-layout.js`.

## v0.1.3 — Tab Khám phá

- Tab **Khám phá**: thẻ cộng đồng Facebook (liên kết tĩnh), thẻ kênh YouTube `@scctlm`, playlist "300 bài FX Typography
  thiếu nhi" và danh sách video (ảnh bìa, tìm kiếm, chip lọc Tất cả/Typography/Photoshop/Illustrator). Link mở bằng trình duyệt mặc định.
- Dữ liệu lấy từ feed RSS playlist YouTube (không cần API key), lưu cache `localStorage` để mở lại có sẵn danh sách; offline thì hiện
  thông báo kèm nút "Thử lại". Facebook không đọc được nội dung bài đăng nếu chưa đăng nhập nên chỉ là liên kết.
- File: `js/explore-feed.js` (tải/parse), `js/explore-tab.js` (giao diện), `css/explore.css`; kiểm tra bằng `tests/check-explore-feed.js`.

## v0.1.2 — Đổi tên thành SCCTLM_Foto

- Plugin và repo GitHub đổi tên từ "MHK DR7" / `hongducdev/DR7` thành **SCCTLM_Foto** (`hongducdev/SCCTLM_Foto`): menu
  Window > Extensions, tiêu đề panel, `Abstract` trong manifest, thông báo, updater (`REPO`), README, tên History/hộp thoại
  trong Photoshop (`SCCTLM_Foto: ...`), thư mục preset Camera Raw (`SCCTLM_Foto Presets`).
- Thư mục cài đổi thành `%APPDATA%\Adobe\CEP\extensions\SCCTLM_Foto`; script cài đổi tên thành `Cai-dat-SCCTLM_Foto.bat`,
  `Fix-CEP-SCCTLM_Foto.reg`, `Hot-reload-SCCTLM_Foto.bat`. `Cai-dat-SCCTLM_Foto.bat` hỏi đổi tên thư mục cài cũ `DR7`
  thành `DR7.disabled` (cùng Extension Id nên sẽ hiện trùng panel nếu để cả hai).
- Bộ Action phím tắt đổi từ `MHK DR7` thành `SCCTLM_Foto`; lần mở panel đầu tiên tự dựng lại bộ mới từ danh sách phím
  đã lưu và xoá bộ cũ (`LEGACY_SET_NAME`).
- Giữ nguyên: Extension Id `com.retouchpanel.*`, tiền tố mã `dr7*` / `DR7_*`, file `.dr7-*`, tên preset cọ/lớp bên trong
  file `.tpl` và script (vd `DR7 Soft Brush`) vì mã tra cứu theo tên đó. Các mục bên dưới giữ tên cũ vì là lịch sử.

## Chưa phát hành — Cọ vẽ và Rim Light đầy đủ chức năng

- Giao diện: nhóm có mũi tên thu gọn (`js/section-collapse.js`), nút trung tính tối, nút chính đỏ (`css/layout.css`).
- **Cọ vẽ**: khung xem trước nét cọ + thanh Kích thước / Độ cứng đọc-ghi trực tiếp cọ hiện tại (`js/brush-controls.js`,
  `jsx/brush-size-hardness.jsx`, lệnh `$._ext_BRUSH`); nút Thiết lập cọ thành "✓ Cọ đã bật", "Về mặc định" hiện cùng hàng khi cọ đã bật.
  Phím tắt Play Action vẫn ở nhóm Action (không gắn vào Cọ vẽ).
- Icon nút vẽ bằng SVG mask (`css/button-icons.css`): bánh răng / dấu tích (Thiết lập cọ), mũi tên hoàn tác (Về mặc định), bàn phím (Gán phím tắt), tải xuống (nạp `.atn`), ống hút màu (Rim Light); bỏ ký tự ⚙ ✓ ⤓ ⌨ trong chữ nút.
- **Rim Light** (nhóm mới, thay hàng "Màu Rim Light"): ô màu tròn, hex, hút Foreground, 7 màu mẫu, thanh Cường độ (độ mờ nhóm).
  Chỉ hiện khi ảnh có nhóm `Rim Light` > lớp `Color`; đổi màu tô lại lớp Color ngay (`RIMCOLOR`), không có nút tạo Rim Light.
- Kiểm chứng trên Photoshop thật: đọc/ghi Size-Hardness, đọc/đặt cường độ nhóm Rim Light.

## v0.1.1 (2026-10-15) — Nút nạp bộ Action và màu Rim Light

- Nhóm **Action** (gộp nút nạp bộ Action, màu Rim Light và Phím tắt Action vào một card, gọn hơn ~100px): mỗi file `.atn` trong `presets/` thành một nút **⤓ <tên file>**, bấm là nạp bộ Action vào
  bảng Actions (`app.load`), không cần mở ảnh. Đọc tên bộ từ đầu file `.atn`; Photoshop đã có bộ cùng tên thì giữ
  nguyên và báo "đã có" thay vì nạp trùng.
- Đóng gói sẵn `presets/Thumbnail_action.atn` (bộ Thumbnail action: Stroke Brush Path, YouTube Rim Light).
  Để trong `presets/` nên cơ chế cập nhật GitHub, đồng bộ máy dev và `watch-plugin.js` tự mang theo.
- Mã: `jsx/action-set-import.jsx` (`$.dr7ImportBundledAtn`), kiểu lệnh `atn` trong `js/panel.js` (bridge trả thêm
  `DR7_EXISTS`), `window.dr7RefreshActions` để danh sách Phím tắt Action cập nhật ngay sau khi nạp.
- Hàng **Màu Rim Light** (chỉ hiện khi ảnh đang mở có nhóm `Rim Light` chứa lớp `Color` — `$._ext_RIMCOLOR.available()`, panel hỏi lại khi focus và mỗi 2,5 giây): ô chọn màu (mặc định theo Foreground, giữ màu người
  dùng đã chọn) + nút **Màu Rim Light** tô lớp `Color` trong nhóm `Rim Light` (`jsx/rim-light-color.jsx`, lệnh `RIMCOLOR`,
  `js/rim-color-controls.js`; bridge `run` nhận thêm tham số màu `#rrggbb`). Lớp `Color` do Action tạo là lớp pixel nên
  được tô lại giữ vùng trong suốt (lớp Solid Color thì đổi màu); 1 bước History, giữ nguyên layer đang chọn.
- Test: `tests/check-script-stability.js` kiểm tra tên file bị từ chối, đọc đúng tên bộ từ `.atn` thật, nạp /
  bỏ qua khi đã có, không alert với `DR7_EXISTS`.

## 2026-10-13 — Header panel, cập nhật từ GitHub Release

- Nút nạp lại `↻` nổi đè card được thay bằng thanh tiêu đề: "MHK DR7 v<phiên bản>" + nút icon SVG Cập nhật
  và Nạp lại cùng phong cách card; dòng trạng thái nhỏ bên dưới (tự giãn chiều cao panel).
- `js/github-updater.js` (mới): đọc `releases/latest` của `hongducdev/DR7`, so tag `vX.Y.Z` với `Version`
  trong `CSXS/manifest.xml`; cập nhật bằng cây file của tag, chỉ tải file runtime có blob sha khác
  `.dr7-version.json`, tải hết rồi mới ghi (`cep.fs`, Base64), xoá đúng file của bản trước đã bị gỡ,
  chặn path ngoài whitelist / `..`, báo khởi động lại khi manifest đổi cấu trúc.
- Panel tự kiểm tra khi mở (im lặng nếu offline), chấm xanh khi có bản mới; cập nhật cần xác nhận và
  khoá các nút lệnh trong lúc tải.
- `Cai-dat-DR7.bat` và `watch-plugin.js` xoá `.dr7-version.json` sau khi chép file.
- Test: `tests/check-github-updater.js` (GitHub + cep.fs giả, chạy module thật); `check-script-stability.js`
  kiểm tra 2 số phiên bản trong manifest trùng nhau.

## 2026-10-13 — Sửa nhóm Da

- `MBPF` (Trắng Da) **không còn xoá History**: action gốc kết thúc bằng "chọn state hiện tại" + "Clear History",
  làm mất toàn bộ Undo của người dùng. Đã bỏ 2 bước đó trong `jsx/main.jsx`.
- Highlight / Giảm Vàng / Trắng Da / Màu tổng chạy qua `$.dr7SkinStep` (`jsx/main.jsx`): mỗi lần bấm là **1 bước
  History** (trước đây 8–17 bước, Ctrl+Z không hoàn tác được 1 lần bấm), và chỉ chạy ở RGB — ảnh Gray/Lab/CMYK
  trước đây chết giữa chừng, để lại layer dở. Lỗi thật vẫn lên bridge kèm file/dòng.
- `db.jsx` (Đánh Khối) thêm kiểm tra chế độ RGB trước khi mở hộp thoại, như các script Da khác.
- `ls/ss/re/db/tc.jsx`: lỗi thật không còn bị báo nhầm "Bạn chưa mở file nào cả" (giống bản sửa nhóm Quy trình).
- `tests/check-script-stability.js` kiểm tra thêm: không lệnh nào `clearEvent` History, guard RGB của 5 script
  hộp thoại, wrapper rethrow của LS/SS/RE/DB/TC, và chạy thật `$.dr7SkinStep` (RGB / lỗi / non-RGB).
  `tests/photoshop-skin-color-audit.jsx` nạp `loader.jsx` vì `pfsd2.jsx` cần `$.dr7SkinStep`.

## 2026-10-13 — Sửa nhóm Quy trình

- `BUGFIX` (workaround treo Photoshop khi mở hộp thoại ScriptUI từ panel CEP) trước đây gọi từ `body onload`,
  luôn chạy trước khi lõi ExtendScript sẵn sàng nên bị bỏ qua lặng lẽ. Nay `js/panel.js` gọi ngay sau khi loader báo
  `DR7_READY`; các hộp thoại Làm Da / Tuỳ chỉnh / Hàng loạt / Chữ-Logo được bảo vệ đúng.
- Nút `SE` đổi nhãn "Tự động" → "Tuỳ chỉnh" (đúng chức năng: hộp thoại bán kính/chi tiết/bảo vệ vùng sáng), xếp cạnh
  nút chính; tooltip DS/SE/BA mô tả đúng việc làm.
- `BA` xử lý mọi ảnh đang mở nên không còn được miễn kiểm tra "chưa mở ảnh"; báo lỗi thống nhất với các nút khác.
- `ds/se/ba.jsx`: lỗi thật không còn bị báo nhầm "Bạn chưa mở file nào cả"; được ném lên bridge để hiện nội dung,
  file, dòng (Huỷ thì im lặng). Chỉ báo "chưa mở file" khi thật sự không có ảnh.
- `install/watch-plugin.js` bỏ thư mục `assets/` đã xoá, thêm `presets/`; `tests/check-live-reload.js` chờ
  `dr7IsBusy` thay cho `mhkPP` đã gỡ.

## 2026-10-13 — Nút preset tự sinh từ thư mục, gỡ 3D LUT

- Mỗi file `.xmp` trong `presets/` thành một nút trên card "Màu & Preset" (`renderPresets()` trong
  `js/panel.js`, dùng `cep.fs.readdir`). Thêm/xoá màu chỉ cần chép file, không sửa code.
- Bridge có thêm `dr7ApplyPreset(file)` → `$.dr7ApplyBundledXmp(file)`. Tên file kiểm tra bằng regex
  ở cả panel lẫn ExtendScript (chỉ chữ không dấu, số, khoảng trắng, `-_()`, đuôi `.xmp`), nên không thể
  thoát khỏi `presets/` hay chèn mã vào chuỗi lệnh.
- Gỡ nút 3D LUT và `applyLUT`: Photoshop không render LUT nạp qua script (cần ICC device-link tự sinh).
- Gỡ lệnh cố định `XMP_MHK05451` (nay là nút tự sinh) và `presets/Fuji_ceremony.xmp` (trùng màu MHK05451).
- Audit live đổi tên `tests/photoshop-preset-audit.jsx`: kiểm tra chọn file, nút tự sinh, và chặn tên ngoài `presets/`.

## 2026-10-13 — Panel chia nhóm dạng card

- Toàn bộ nút chia thành 5 card có tiêu đề: Quy trình (vàng), Da (xanh lá), Chân dung (hồng),
  Hoa văn (xanh dương), Màu & Preset (tím). Mỗi nhóm đủ hàng 3 cột, không còn ô trống.
- Nút trong card: nền mờ cùng tông + viền màu nhấn, đổ đầy khi rê chuột; `Làm Da V5.0` là nút chính
  đổ đầy rộng cả hàng; preset áp nhanh tím có chấm màu, lưới 2 cột cho tên dài.
- Màu nhấn khai báo một chỗ qua biến `--accent` trên từng `.group-*` trong `css/layout.css`.
- `panel.js` tính chiều cao panel theo `.panel` thay vì `.action-grid` đầu tiên, để các card không bị cắt.

## 2026-10-13 — Dọn module preset, gỡ bản vá biến `C` sai chẩn đoán

- Gỡ bản vá xoá biến toàn cục `C` trong `loader.jsx` (commit `89c2cba`). Kiểm chứng lại: Camera Raw Filter
  chạy bình thường dù `4.jsxbin` để lại `C`; lỗi `Panel() is not a function` lúc trước do script thử nghiệm
  tự khai báo `C` rồi bị `4.jsxbin` ghi đè. Nguyên nhân thật khiến preset không đổi màu là key `LCs ` sai.
- `jsx/preset-lut.jsx`: gộp phần chọn file (`resolveFile`, `cancelled`), bỏ đường dẫn cá nhân viết cứng,
  bỏ đăng ký lệnh trùng (loader đã chép `$.presetLutCommands`), chỉ copy preset vào Camera Raw khi người dùng
  tự chọn file và ghi log thay vì nuốt lỗi, `decodeURI` an toàn với tên file có `%`.
- `applyLUT`: dựng đủ descriptor + `setd` + dọn layer khi lỗi. Vẫn chưa render màu — xem "Còn tồn đọng".

**Còn tồn đọng:** nút 3D LUT tạo layer Color Lookup nhưng ảnh không đổi. Photoshop render LUT từ ICC
device-link (key `profile`) tự sinh khi nạp qua giao diện; script chưa tạo được dữ liệu này.

## 2026-10-13 — Nút màu nhanh MHK05451 + sửa Camera Raw Filter

- Thêm nút `MHK05451` (`XMP_MHK05451`): áp preset đóng gói `presets/MHK05451.xmp` bằng 1 click,
  không hỏi file, không mở hộp thoại. Helper `quickPreset()` trong `jsx/preset-lut.jsx` dùng lại cho nút sau.
- Preset XMP truyền thiết lập qua key `XMPp` (XMPParameters) thay cho `LCs ` (LocalAdjustments — sai key)
  + `Previous.xmp`. Trước đây preset không đổi màu ảnh; nay áp đúng. Không còn ghi đè `Previous.xmp` của người dùng.
- `sanitizeAcrXmp()` bỏ `crs:Temperature/Tint` dạng Kelvin (chỉ có nghĩa với RAW) khi áp lên ảnh đã render.
- Test: unit test sanitizer cho sidecar RAW; audit live kiểm tra nút MHK05451 đổi màu điểm ảnh.

## 2026-09-16 — Preset XMP áp dụng tự động (không cần thao tác)

- `APPLY_PRESET_XMP` chạy hoàn toàn tự động: đặt thiết lập XMP làm "previous conversion" của Camera Raw
  rồi gọi bộ lọc với `Sett = Prev` và `DialogModes.NO`. Camera Raw tự render vào layer `Preset - [tên]`
  và tự đóng — không còn hộp thoại phải bấm OK.
- Sửa lỗi **"Unsupported Edits — edited in a newer version of Camera Raw"**:
  descriptor trước đây khai báo cứng `CrVe = "15.0"` (Camera Raw 15) trong khi máy đang chạy Camera Raw 14.2,
  khiến ACR coi thiết lập là "từ phiên bản tương lai". Log ACR xác nhận:
  `Settings are from future ACR version 0f000000 (15.0.0.0). Current version is 0e020000 (14.2.0.0)`.
  Đã bỏ `CrVe` hoàn toàn và thêm `sanitizeAcrXmp()` loại bỏ mọi khai báo `crs:Version` trước khi đưa
  thiết lập vào Camera Raw, nên preset xuất từ ACR mới hơn cũng không còn gây cảnh báo.
- Giữ nguyên dữ liệu preset: `crs:Exposure2012`, `crs:ToneCurvePV2012`, `crs:PresetName`… không bị thay đổi;
  thiết lập được đánh dấu `crs:HasSettings="True"` nếu file gốc thiếu.
- Nếu cả hai lần chạy tự động đều lỗi, chỉ khi đó mới mở Camera Raw để người dùng tự xác nhận
  (`withDialog: false` sẽ tắt hẳn đường dự phòng này).
- Kiểm chứng: `tests/check-script-stability.js` chạy thẳng module để kiểm tra bộ làm sạch payload
  (assertion thất bại nếu còn `crs:Version`); `tests/photoshop-preset-lut-audit.jsx` kiểm tra trên
  Photoshop thật rằng preset đổi màu điểm ảnh và file staging không còn khai báo phiên bản.

## 2026-09-16 — Áp dụng Preset XMP và 3D LUT

- Thêm 2 nút điều khiển `Preset XMP` và `3D LUT` vào hàng cuối của panel (lấp đầy 3 cột, giữ nguyên chuẩn 235px).
- Thêm module lõi `jsx/preset-lut.jsx`:
  - `APPLY_PRESET_XMP`: Tải trước thiết lập XMP vào `Previous.xmp` và Camera Raw Settings, mở giao diện bộ lọc Camera Raw với thông số từ file XMP nạp sẵn; khi bấm OK, Camera Raw áp dụng hiệu ứng lên layer gộp độc lập (`Preset - [tên preset]`) rồi đóng lại; nếu bấm Cancel, layer tạm được tự động thu hồi.
  - `APPLY_LUT`: Tạo lớp điều chỉnh Color Lookup và nạp dữ liệu nhị phân file 3D LUT (.cube, .3dl, .look).
- Tích hợp sẵn preset mẫu `presets/Fuji_ceremony.xmp`.
- Cập nhật `loader.jsx` và đồng bộ bộ kiểm thử tự động `tests/check-script-stability.js`.

## 2026-09-16 — Keep only working functions (26 buttons)

- Remove every unavailable (dimmed) action button and the whole icon toolbar + logo from index.html.
  Panel now has exactly 26 action buttons plus the ↻ reload button; content height shrinks to fit.
- Delete the scripts that only served removed features: js/pp.js, css/icons.css, css/style.css,
  jsx/5.jsxbin (Tần số 8/16), jsx/{002,004,007,014,015,017,br,cr,dark,dv,ee,fade,fit,fs,light,liq,mid,sm,st,vw}.jsx.
- Trim jsx/main.jsx from 21,511 to 2,432 lines: keep only GGXS, TJSH, JMXS, TJYY, FSJH, MBPF, ZCZQ, DKACR
  (reachability from those roots, including string-form calls, removes 72 top-level blocks: other commands,
  panel_* wrapper dialogs and the leftover stigmata/DRM code).
- Trim jsx/mhk-replacements.jsx to CGYSB, MLXG, mcwl, sfb and PP_DETAIL; drop backgrounds, hide-texture,
  mixer-brush and the unused pattern helpers.
- Trim jsx/Photoshop.jsx to the BUGFIX startup helper (ZO/SP/HB/PA/CL/PC/SA/MA/BW/FW/LA tools removed).
- Remove unused resources: assets/ and every img/ theme folder; only img/icon-large.png (panel icon) remains.
- Loader no longer evaluates jsx/5.jsxbin; verify_plugin.js accepts commands defined in $.mhkReplacements.
- Checks: _dev/tools/check_syntax.js (15/15 files), _dev/tools/check-autorun.js (16 core files, 0 side effects),
  _dev/tools/verify_plugin.js (12 doa + 15 onClickButton commands, bridge payloads valid), verify_assets.js.

## 2026-09-16 — Original MHK resources and hot reload

- Add eight original PAT tiles (100,654 bytes) with stable UUIDs and a dependency-free generator.
- Replace 13 unavailable actions; add pp.js for backgrounds, detail, texture visibility and Mixer Brush.
- Native Photoshop 23.2 verification: PAT import and 36/36 replacement command cases on RGB 8/16-bit; output layers are named and nonempty.
- Fix stamped-layer identity handling and Find Edges action call; avoid preset name collisions.
- Add manual reload and Node watcher for runtime source sync. Busy panel commands defer copying/reload.
- Live installed CEP verification passed manual reload, source save, automatic copy/reload and restoration.
- Refit restored actions: 57 buttons, 738px content height, 6px bottom spacing.
- New effects intentionally differ from DR6. Manifest/CEP configuration changes still require Photoshop restart.
- Checks: tests/check-script-stability.js, tests/check-hot-reload.js, tests/check-live-reload.js, tests/photoshop-replacements-audit.jsx.

## 2026-09-15 — Compact panel layout

- Reflow working actions into a dense three-column grid at the 235px CEP width.
- Reduce button height and spacing; soften the existing category colors and interaction states.
- Hide confirmed unavailable controls and shorten five long labels with full tooltips retained.
- Visual content ends at 607px; no clipped, wrapped or horizontally overflowing labels.

## 2026-09-15 — Script stability

- High: fix evalFile caller-scope loss of 33 main command functions with explicit namespace exports.
- Preserve loader helpers; report all loading errors and require confirmed readiness.
- Prevent overlapping commands; report host error context and restore dialog/ruler preferences.
- Restore 10 script resources and matching binary preset names; resolve paths from CEP root.
- Repair typeof token typos; use native eyedropper when optional preset absent; material file picker.
- Disable 13 confirmed unsupported legacy pattern/source-layer actions, retaining explanatory tooltips.
- Verification: 72 callable entries, 36 loaded files, 16 image operations and 11 tools passed in Photoshop 23.2.
- Limit: missing original pattern assets; interactive/batch flows and other image modes not fully verified.
- Regression checks: tests/check-script-stability.js and tests/photoshop-script-audit.jsx.
