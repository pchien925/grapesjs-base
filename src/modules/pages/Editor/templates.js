// Full-page starter HTML for the template picker. Reuses the pb-section/pb-container/pb-row
// classes from blocks.js so the mobile stacking rule in pageBuilderBaseStyles applies here too.
// Every template shares the same header/footer shell so a picked page already reads as a
// complete site, not just an isolated content block.
const SITE_HEADER = `
<header class="pb-section" style="padding:16px 24px;border-bottom:1px solid #eee;">
    <div class="pb-container" style="max-width:1200px;margin:0 auto;display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:16px;">
        <div style="font-size:20px;font-weight:700;color:#1677ff;">Logo</div>
        <nav style="display:flex;gap:24px;flex-wrap:wrap;">
            <a href="#" style="color:#333;text-decoration:none;">Trang chủ</a>
            <a href="#" style="color:#333;text-decoration:none;">Giới thiệu</a>
            <a href="#" style="color:#333;text-decoration:none;">Dịch vụ</a>
            <a href="#" style="color:#333;text-decoration:none;">Liên hệ</a>
        </nav>
        <a href="#" style="padding:8px 20px;background:#1677ff;color:#fff;border-radius:6px;text-decoration:none;font-weight:600;">Liên hệ ngay</a>
    </div>
</header>`;

const SITE_FOOTER = `
<footer class="pb-section" style="padding:48px 24px 24px;background:#1f2430;color:#c9ccd3;">
    <div class="pb-container" style="max-width:1200px;margin:0 auto;">
        <div class="pb-row" style="display:flex;gap:40px;padding-bottom:32px;border-bottom:1px solid rgba(255,255,255,0.1);">
            <div class="pb-col" style="flex:2;">
                <div style="font-size:20px;font-weight:700;color:#fff;margin-bottom:12px;">Logo</div>
                <p style="margin:0;line-height:1.7;max-width:320px;">Mô tả ngắn gọn về công ty hoặc thương hiệu của bạn.</p>
            </div>
            <div class="pb-col" style="flex:1;">
                <h4 style="color:#fff;margin:0 0 12px;font-size:15px;">Liên kết</h4>
                <p style="margin:0 0 8px;"><a href="#" style="color:#c9ccd3;text-decoration:none;">Trang chủ</a></p>
                <p style="margin:0 0 8px;"><a href="#" style="color:#c9ccd3;text-decoration:none;">Giới thiệu</a></p>
                <p style="margin:0;"><a href="#" style="color:#c9ccd3;text-decoration:none;">Liên hệ</a></p>
            </div>
            <div class="pb-col" style="flex:1;">
                <h4 style="color:#fff;margin:0 0 12px;font-size:15px;">Liên hệ</h4>
                <p style="margin:0 0 8px;">contact@example.com</p>
                <p style="margin:0;">0900 000 000</p>
            </div>
        </div>
        <p style="margin:16px 0 0;text-align:center;font-size:13px;">© 2026 Công ty của bạn. Bảo lưu mọi quyền.</p>
    </div>
</footer>`;

const buildPage = (sections) => [SITE_HEADER, ...sections, SITE_FOOTER].join('\n');

const LANDING_HERO = `
<section class="pb-section" style="padding:80px 24px;background:#f5f8ff;">
    <div class="pb-container" style="max-width:900px;margin:0 auto;text-align:center;">
        <h1 style="margin:0 0 16px;font-size:44px;font-weight:700;">Tiêu đề nổi bật cho sản phẩm/dịch vụ của bạn</h1>
        <p style="margin:0 0 32px;font-size:18px;color:#555;line-height:1.6;">Mô tả ngắn gọn giá trị bạn mang lại cho khách hàng, giúp họ hiểu ngay vì sao nên chọn bạn.</p>
        <a href="#" style="display:inline-block;padding:14px 36px;background:#1677ff;color:#fff;border-radius:8px;text-decoration:none;font-weight:600;">Bắt đầu ngay</a>
    </div>
</section>`;

const LANDING_TRUSTED_BY = `
<section class="pb-section" style="padding:32px 24px;">
    <div class="pb-container" style="max-width:1200px;margin:0 auto;">
        <p style="text-align:center;color:#999;font-size:13px;margin:0 0 20px;text-transform:uppercase;letter-spacing:1px;">Được tin dùng bởi</p>
        <div class="pb-row" style="display:flex;gap:32px;justify-content:center;align-items:center;flex-wrap:wrap;">
            <div style="font-weight:700;color:#bbb;font-size:18px;">LOGO 1</div>
            <div style="font-weight:700;color:#bbb;font-size:18px;">LOGO 2</div>
            <div style="font-weight:700;color:#bbb;font-size:18px;">LOGO 3</div>
            <div style="font-weight:700;color:#bbb;font-size:18px;">LOGO 4</div>
        </div>
    </div>
</section>`;

const LANDING_FEATURES = `
<section class="pb-section" style="padding:64px 24px;">
    <div class="pb-container" style="max-width:1200px;margin:0 auto;">
        <h2 style="text-align:center;margin:0 0 40px;font-size:28px;font-weight:600;">Vì sao chọn chúng tôi</h2>
        <div class="pb-row" style="display:flex;gap:32px;">
            <div class="pb-col" style="flex:1;text-align:center;">
                <div style="width:56px;height:56px;border-radius:50%;background:#1677ff;margin:0 auto 16px;"></div>
                <h3 style="margin:0 0 8px;font-size:18px;font-weight:600;">Tính năng 1</h3>
                <p style="margin:0;color:#666;line-height:1.6;">Mô tả ngắn cho tính năng hoặc lợi ích thứ nhất.</p>
            </div>
            <div class="pb-col" style="flex:1;text-align:center;">
                <div style="width:56px;height:56px;border-radius:50%;background:#1677ff;margin:0 auto 16px;"></div>
                <h3 style="margin:0 0 8px;font-size:18px;font-weight:600;">Tính năng 2</h3>
                <p style="margin:0;color:#666;line-height:1.6;">Mô tả ngắn cho tính năng hoặc lợi ích thứ hai.</p>
            </div>
            <div class="pb-col" style="flex:1;text-align:center;">
                <div style="width:56px;height:56px;border-radius:50%;background:#1677ff;margin:0 auto 16px;"></div>
                <h3 style="margin:0 0 8px;font-size:18px;font-weight:600;">Tính năng 3</h3>
                <p style="margin:0;color:#666;line-height:1.6;">Mô tả ngắn cho tính năng hoặc lợi ích thứ ba.</p>
            </div>
        </div>
    </div>
</section>`;

const LANDING_PRICING = `
<section class="pb-section" style="padding:64px 24px;background:#f5f8ff;">
    <div class="pb-container" style="max-width:1200px;margin:0 auto;">
        <h2 style="text-align:center;margin:0 0 40px;font-size:28px;font-weight:600;">Bảng giá</h2>
        <div class="pb-row" style="display:flex;gap:24px;align-items:stretch;">
            <div class="pb-col" style="flex:1;background:#fff;border:1px solid #e5e5e5;border-radius:12px;padding:32px 24px;text-align:center;">
                <h3 style="margin:0 0 8px;font-size:18px;font-weight:600;">Cơ bản</h3>
                <div style="font-size:32px;font-weight:700;margin:16px 0;">499.000đ<span style="font-size:14px;font-weight:400;color:#999;">/tháng</span></div>
                <p style="margin:0 0 24px;color:#666;">Phù hợp cho cá nhân mới bắt đầu.</p>
                <a href="#" style="display:inline-block;padding:10px 28px;border:1px solid #1677ff;color:#1677ff;border-radius:6px;text-decoration:none;font-weight:600;">Chọn gói</a>
            </div>
            <div class="pb-col" style="flex:1;background:#1677ff;border-radius:12px;padding:32px 24px;text-align:center;color:#fff;">
                <h3 style="margin:0 0 8px;font-size:18px;font-weight:600;">Chuyên nghiệp</h3>
                <div style="font-size:32px;font-weight:700;margin:16px 0;">999.000đ<span style="font-size:14px;font-weight:400;opacity:0.8;">/tháng</span></div>
                <p style="margin:0 0 24px;opacity:0.9;">Phù hợp cho doanh nghiệp nhỏ.</p>
                <a href="#" style="display:inline-block;padding:10px 28px;background:#fff;color:#1677ff;border-radius:6px;text-decoration:none;font-weight:600;">Chọn gói</a>
            </div>
            <div class="pb-col" style="flex:1;background:#fff;border:1px solid #e5e5e5;border-radius:12px;padding:32px 24px;text-align:center;">
                <h3 style="margin:0 0 8px;font-size:18px;font-weight:600;">Doanh nghiệp</h3>
                <div style="font-size:32px;font-weight:700;margin:16px 0;">Liên hệ</div>
                <p style="margin:0 0 24px;color:#666;">Giải pháp tuỳ chỉnh theo nhu cầu.</p>
                <a href="#" style="display:inline-block;padding:10px 28px;border:1px solid #1677ff;color:#1677ff;border-radius:6px;text-decoration:none;font-weight:600;">Liên hệ</a>
            </div>
        </div>
    </div>
</section>`;

const LANDING_TESTIMONIAL = `
<section class="pb-section" style="padding:64px 24px;">
    <div class="pb-container" style="max-width:800px;margin:0 auto;text-align:center;">
        <blockquote style="margin:0 0 16px;padding:0;border:0;font-size:22px;font-style:italic;color:#333;">"Trích dẫn hoặc lời chứng thực từ khách hàng hài lòng."</blockquote>
        <p style="margin:0;font-weight:600;">Tên khách hàng — Chức danh</p>
    </div>
</section>`;

const LANDING_CTA = `
<section class="pb-section" style="padding:64px 24px;background:#f5f8ff;">
    <div class="pb-container" style="max-width:700px;margin:0 auto;text-align:center;">
        <h2 style="margin:0 0 16px;font-size:26px;font-weight:600;">Sẵn sàng bắt đầu?</h2>
        <p style="margin:0 0 24px;color:#666;">Liên hệ với chúng tôi ngay hôm nay để được tư vấn miễn phí.</p>
        <a href="#" style="display:inline-block;padding:14px 36px;background:#1677ff;color:#fff;border-radius:8px;text-decoration:none;font-weight:600;">Liên hệ ngay</a>
    </div>
</section>`;

const ABOUT_HERO = `
<section class="pb-section" style="padding:72px 24px;">
    <div class="pb-container" style="max-width:1000px;margin:0 auto;text-align:center;">
        <h1 style="margin:0 0 16px;font-size:36px;font-weight:700;">Về chúng tôi</h1>
        <p style="margin:0;font-size:16px;color:#555;line-height:1.7;">Giới thiệu ngắn gọn về công ty, sứ mệnh và giá trị cốt lõi.</p>
    </div>
</section>`;

const ABOUT_STORY = `
<section class="pb-section" style="padding:48px 24px;">
    <div class="pb-container" style="max-width:1200px;margin:0 auto;">
        <div class="pb-row" style="display:flex;gap:40px;align-items:center;">
            <div class="pb-col" style="flex:1;">
                <img src="https://placehold.co/600x400?text=Hinh+anh" style="max-width:100%;border-radius:12px;display:block;" />
            </div>
            <div class="pb-col" style="flex:1;">
                <h2 style="margin:0 0 12px;font-size:26px;font-weight:600;">Câu chuyện của chúng tôi</h2>
                <p style="margin:0;color:#666;line-height:1.7;">Chia sẻ hành trình hình thành và phát triển, những cột mốc quan trọng của doanh nghiệp.</p>
            </div>
        </div>
    </div>
</section>`;

const ABOUT_STATS = `
<section class="pb-section" style="padding:56px 24px;background:#f5f8ff;">
    <div class="pb-container" style="max-width:1200px;margin:0 auto;">
        <div class="pb-row" style="display:flex;gap:24px;text-align:center;">
            <div class="pb-col" style="flex:1;">
                <div style="font-size:36px;font-weight:700;color:#1677ff;">100+</div>
                <div style="color:#666;margin-top:4px;">Khách hàng</div>
            </div>
            <div class="pb-col" style="flex:1;">
                <div style="font-size:36px;font-weight:700;color:#1677ff;">10+</div>
                <div style="color:#666;margin-top:4px;">Năm kinh nghiệm</div>
            </div>
            <div class="pb-col" style="flex:1;">
                <div style="font-size:36px;font-weight:700;color:#1677ff;">50+</div>
                <div style="color:#666;margin-top:4px;">Dự án</div>
            </div>
        </div>
    </div>
</section>`;

const ABOUT_VALUES = `
<section class="pb-section" style="padding:64px 24px;">
    <div class="pb-container" style="max-width:1200px;margin:0 auto;">
        <h2 style="text-align:center;margin:0 0 40px;font-size:26px;font-weight:600;">Giá trị cốt lõi</h2>
        <div class="pb-row" style="display:flex;gap:32px;">
            <div class="pb-col" style="flex:1;text-align:center;">
                <h3 style="margin:0 0 8px;font-size:17px;font-weight:600;">Sứ mệnh</h3>
                <p style="margin:0;color:#666;line-height:1.6;">Mô tả sứ mệnh mà doanh nghiệp theo đuổi.</p>
            </div>
            <div class="pb-col" style="flex:1;text-align:center;">
                <h3 style="margin:0 0 8px;font-size:17px;font-weight:600;">Tầm nhìn</h3>
                <p style="margin:0;color:#666;line-height:1.6;">Định hướng phát triển trong tương lai.</p>
            </div>
            <div class="pb-col" style="flex:1;text-align:center;">
                <h3 style="margin:0 0 8px;font-size:17px;font-weight:600;">Giá trị</h3>
                <p style="margin:0;color:#666;line-height:1.6;">Những nguyên tắc cốt lõi trong hoạt động.</p>
            </div>
        </div>
    </div>
</section>`;

const ABOUT_TEAM = `
<section class="pb-section" style="padding:64px 24px;background:#f5f8ff;">
    <div class="pb-container" style="max-width:1200px;margin:0 auto;">
        <h2 style="text-align:center;margin:0 0 40px;font-size:26px;font-weight:600;">Đội ngũ của chúng tôi</h2>
        <div class="pb-row" style="display:flex;gap:32px;">
            <div class="pb-col" style="flex:1;text-align:center;">
                <img src="https://placehold.co/200x200?text=Anh" style="width:120px;height:120px;border-radius:50%;margin:0 auto 12px;display:block;" />
                <h3 style="margin:0 0 4px;font-size:16px;font-weight:600;">Họ và tên</h3>
                <p style="margin:0;color:#666;">Chức danh</p>
            </div>
            <div class="pb-col" style="flex:1;text-align:center;">
                <img src="https://placehold.co/200x200?text=Anh" style="width:120px;height:120px;border-radius:50%;margin:0 auto 12px;display:block;" />
                <h3 style="margin:0 0 4px;font-size:16px;font-weight:600;">Họ và tên</h3>
                <p style="margin:0;color:#666;">Chức danh</p>
            </div>
            <div class="pb-col" style="flex:1;text-align:center;">
                <img src="https://placehold.co/200x200?text=Anh" style="width:120px;height:120px;border-radius:50%;margin:0 auto 12px;display:block;" />
                <h3 style="margin:0 0 4px;font-size:16px;font-weight:600;">Họ và tên</h3>
                <p style="margin:0;color:#666;">Chức danh</p>
            </div>
        </div>
    </div>
</section>`;

const ABOUT_CTA = `
<section class="pb-section" style="padding:64px 24px;">
    <div class="pb-container" style="max-width:700px;margin:0 auto;text-align:center;">
        <h2 style="margin:0 0 16px;font-size:26px;font-weight:600;">Cùng đồng hành với chúng tôi</h2>
        <p style="margin:0 0 24px;color:#666;">Tìm hiểu thêm về cách chúng tôi có thể hỗ trợ bạn.</p>
        <a href="#" style="display:inline-block;padding:14px 36px;background:#1677ff;color:#fff;border-radius:8px;text-decoration:none;font-weight:600;">Liên hệ ngay</a>
    </div>
</section>`;

const CONTACT_HERO = `
<section class="pb-section" style="padding:72px 24px;text-align:center;">
    <div class="pb-container" style="max-width:800px;margin:0 auto;">
        <h1 style="margin:0 0 16px;font-size:36px;font-weight:700;">Liên hệ với chúng tôi</h1>
        <p style="margin:0;color:#555;">Chúng tôi luôn sẵn sàng lắng nghe và hỗ trợ bạn.</p>
    </div>
</section>`;

const CONTACT_INFO_FORM = `
<section class="pb-section" style="padding:0 24px 64px;">
    <div class="pb-container" style="max-width:1200px;margin:0 auto;">
        <div class="pb-row" style="display:flex;gap:40px;">
            <div class="pb-col" style="flex:1;">
                <h3 style="margin:0 0 16px;font-size:20px;font-weight:600;">Thông tin liên hệ</h3>
                <p style="margin:0 0 8px;color:#666;">Địa chỉ: 123 Đường ABC, Quận 1, TP.HCM</p>
                <p style="margin:0 0 8px;color:#666;">Điện thoại: 0900 000 000</p>
                <p style="margin:0;color:#666;">Email: contact@example.com</p>
            </div>
            <div class="pb-col" style="flex:1;">
                <form style="display:flex;flex-direction:column;gap:12px;">
                    <input type="text" placeholder="Họ và tên" style="padding:10px 12px;border:1px solid #d9d9d9;border-radius:6px;" />
                    <input type="email" placeholder="Email" style="padding:10px 12px;border:1px solid #d9d9d9;border-radius:6px;" />
                    <textarea placeholder="Nội dung" rows="4" style="padding:10px 12px;border:1px solid #d9d9d9;border-radius:6px;font-family:inherit;"></textarea>
                    <button type="submit" style="padding:12px;background:#1677ff;color:#fff;border:none;border-radius:6px;font-weight:600;cursor:pointer;">Gửi liên hệ</button>
                </form>
            </div>
        </div>
    </div>
</section>`;

const CONTACT_FAQ = `
<section class="pb-section" style="padding:0 24px 64px;">
    <div class="pb-container" style="max-width:800px;margin:0 auto;">
        <h2 style="text-align:center;margin:0 0 32px;font-size:24px;font-weight:600;">Câu hỏi thường gặp</h2>
        <div style="display:flex;flex-direction:column;gap:16px;">
            <div style="border:1px solid #e5e5e5;border-radius:8px;padding:16px 20px;">
                <h3 style="margin:0 0 8px;font-size:16px;font-weight:600;">Thời gian phản hồi trong bao lâu?</h3>
                <p style="margin:0;color:#666;line-height:1.6;">Chúng tôi thường phản hồi trong vòng 24 giờ làm việc.</p>
            </div>
            <div style="border:1px solid #e5e5e5;border-radius:8px;padding:16px 20px;">
                <h3 style="margin:0 0 8px;font-size:16px;font-weight:600;">Tôi có thể đặt lịch hẹn trực tiếp không?</h3>
                <p style="margin:0;color:#666;line-height:1.6;">Có, vui lòng liên hệ trước qua điện thoại hoặc email để sắp xếp lịch hẹn.</p>
            </div>
            <div style="border:1px solid #e5e5e5;border-radius:8px;padding:16px 20px;">
                <h3 style="margin:0 0 8px;font-size:16px;font-weight:600;">Chi phí tư vấn ban đầu là bao nhiêu?</h3>
                <p style="margin:0;color:#666;line-height:1.6;">Buổi tư vấn đầu tiên hoàn toàn miễn phí.</p>
            </div>
        </div>
    </div>
</section>`;

const CONTACT_MAP = `
<section class="pb-section" style="padding:0;">
    <iframe src="https://maps.google.com/maps?q=Hanoi&output=embed" style="width:100%;height:360px;border:0;display:block;" allowfullscreen loading="lazy"></iframe>
</section>`;

export const pageTemplates = [
    {
        id: 'landing',
        name: 'Landing page',
        description: 'Banner, khách hàng tiêu biểu, tính năng, bảng giá, đánh giá và kêu gọi hành động.',
        icon: '🚀',
        previewColor: '#e6f0ff',
        html: buildPage([
            LANDING_HERO,
            LANDING_TRUSTED_BY,
            LANDING_FEATURES,
            LANDING_PRICING,
            LANDING_TESTIMONIAL,
            LANDING_CTA,
        ]),
    },
    {
        id: 'about',
        name: 'Giới thiệu',
        description: 'Câu chuyện thương hiệu, số liệu, giá trị cốt lõi và đội ngũ — phù hợp trang "Về chúng tôi".',
        icon: '🏢',
        previewColor: '#eef7ee',
        html: buildPage([ABOUT_HERO, ABOUT_STORY, ABOUT_STATS, ABOUT_VALUES, ABOUT_TEAM, ABOUT_CTA]),
    },
    {
        id: 'contact',
        name: 'Liên hệ',
        description: 'Thông tin liên hệ, biểu mẫu gửi yêu cầu, câu hỏi thường gặp và bản đồ.',
        icon: '✉️',
        previewColor: '#fff3e6',
        html: buildPage([CONTACT_HERO, CONTACT_INFO_FORM, CONTACT_FAQ, CONTACT_MAP]),
    },
];
