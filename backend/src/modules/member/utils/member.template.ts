export interface MemberCardHtmlParams {
  membershipId?: string;
  nameHi: string;
  designationHi: string;
  addressHi: string;
  phone?: string;
  logoBase64: string;
  photoBase64: string;
  sigBase64: string;
  validFromStr?: string;
  validUntilStr?: string;
}

export interface MemberCardEmailContent {
  subject: string;
  text: string;
}

export const buildMemberCardEmail = (
  memberName: string,
): MemberCardEmailContent => ({
  subject: "VPMH Member I-Card",
  text: `Dear ${memberName},\n\nYour Vishwa Patrakar Mahasangh Member I-Card has been generated successfully.\n\nPlease find your official Member I-Card attached to this email.\n\nRegards,\nVishwa Patrakar Mahasangh`,
});

export const buildMemberIdCardHtml = ({
  membershipId,
  nameHi,
  designationHi,
  addressHi,
  phone,
  logoBase64,
  photoBase64,
  sigBase64,
  validFromStr,
  validUntilStr,
}: MemberCardHtmlParams): string => `
  <!DOCTYPE html>
  <html lang="en">
    <head>
      <meta charset="UTF-8" />
      <style>
        @import url('https://fonts.googleapis.com/css2?family=Tiro+Devanagari+Hindi:ital,wght@0,400;0,700;1,400;1,700&display=swap');
        
        * {
          box-sizing: border-box;
          font-family: Arial, sans-serif;
          -webkit-print-color-adjust: exact !important;
          print-color-adjust: exact !important;
        }
        
        body {
          margin: 0;
          padding: 0;
          display: flex;
          justify-content: center;
          align-items: center;
          background: #fff;
          width: 550px;
          height: 900px;
        }
        
        .card-wrapper {
          background-color: white;
          border: 1px solid #000;
          width: 530px;
          height: 880px;
          position: relative;
          overflow: hidden;
          margin: auto;
        }

        .press-corner {
          position: absolute;
          top: 0;
          left: 0;
          width: 130px;
          height: 130px;
          background-color: #d12222;
          border-radius: 0 0 100% 0;
          z-index: 5;
        }
        
        .press-text {
          position: absolute;
          top: 50px;
          left: 20px;
          color: #fde047;
          font-weight: 900;
          font-size: 22px;
          transform: rotate(-45deg);
          letter-spacing: 0.15em;
          text-shadow: 1px 1px 2px rgba(0,0,0,0.4);
        }

        .r-no {
          position: absolute;
          top: 10px;
          right: 15px;
          color: #d12222;
          font-size: 10px;
          font-weight: 800;
        }

        .header-content {
          text-align: center;
          padding-top: 20px;
          padding-left: 100px;
          padding-right: 20px;
          position: relative;
          z-index: 10;
        }

        .header-top-row {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 15px;
        }

        .logo-img {
          width: 55px;
          height: auto;
        }

        .main-title {
          font-size: 30px;
          font-weight: bold;
          color: #d12222;
          margin: 0;
          font-family: 'Tiro Devanagari Hindi', serif;
        }

        .sub-title {
          font-size: 12px;
          font-weight: bold;
          color: #0d226a;
          margin: -2px 0 0 0;
          line-height: 1.1;
          font-family: 'Tiro Devanagari Hindi', serif;
        }

        .tertiary-title {
          font-size: 18px;
          font-weight: bold;
          color: #d12222;
          margin: 2px 0 0 0;
          line-height: 1.1;
          font-family: 'Tiro Devanagari Hindi', serif;
        }

        .contact-info {
          font-size: 10px;
          color: #444;
          font-weight: normal;
          margin: 2px 0 0 0;
        }

        .bg-curve-top {
          position: absolute;
          top: 150px;
          left: -50px;
          right: -50px;
          height: 10px;
          border-radius: 50%;
          box-shadow: 0 -2px 0 0 rgba(209, 34, 34, 0.4);
          z-index: 1;
        }

        .body-section {
          position: relative;
          z-index: 10;
          display: flex;
          margin-top: 75px;
          padding: 0 40px;
          gap: 20px;
          align-items: flex-start;
          min-height: 140px;
        }

        .watermark {
          position: absolute;
          top: 40px;
          left: 50%;
          transform: translateX(-50%);
          width: 300px;
          height: auto;
          opacity: 0.12;
          z-index: -1;
        }

        .photo-box {
          width: 95px;
          height: 120px;
          border: 1px solid #d12222;
          background: #fff;
          display: flex;
          align-items: center;
          justify-content: center;
          text-align: center;
          flex-shrink: 0;
        }
        
        .photo-box img {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }

        .photo-unavailable {
          font-size: 12px;
          color: #666;
          font-weight: bold;
        }

        .info-list {
          flex: 1;
          padding-top: 5px;
        }
        
        .info-row {
          display: flex;
          margin-bottom: 7px;
          font-size: 14px;
        }
        
        .info-label {
          width: 85px;
          color: #d12222;
          font-weight: bold;
          font-family: 'Tiro Devanagari Hindi', serif;
        }
        
        .info-colon {
          color: #d12222;
          font-weight: bold;
          margin-right: 12px;
        }
        
        .info-value {
          font-weight: bold;
          color: #000;
          flex: 1;
          border-bottom: 1.5px dotted #3b82f6;
          padding-bottom: 2px;
        }

        .signatures-wrapper {
          margin-top: 10px;
          padding: 0 60px;
          position: relative;
          z-index: 10;
        }

        .signatures-area {
          display: flex;
          justify-content: center;
          width: 100%;
        }

        .signatures-img {
          width: 100%;
          height: auto;
        }

        .signatures-titles {
          display: flex;
          justify-content: space-between;
          padding: 0 15px;
          margin-top: -5px;
        }

        .sig-title {
          font-size: 13px;
          color: #000;
          font-weight: bold;
          font-family: 'Tiro Devanagari Hindi', serif;
        }

        .hr-line {
          border-top: 2px solid #000;
          margin: 10px 30px;
          position: relative;
          z-index: 10;
        }

        .registration-text {
          text-align: center;
          font-family: 'Tiro Devanagari Hindi', serif;
          font-size: 14px;
          color: #1e3a8a;
          font-weight: bold;
          margin: 6px 20px;
          line-height: 1.5;
          position: relative;
          z-index: 10;
        }

        .registration-text .bold-blue {
          text-decoration: underline;
        }

        .validity-container {
          text-align: center;
          margin: 10px 0;
          position: relative;
          z-index: 10;
        }
        
        .validity-badge {
          display: inline-block;
          border: 1.5px solid #d12222;
          border-radius: 20px;
          padding: 4px 25px;
          color: #d12222;
          font-weight: bold;
          font-size: 13px;
          background: #fff;
        }

        .terms-section {
          padding: 0 30px;
          position: relative;
          z-index: 10;
        }
        
        .terms-title {
          text-align: center;
          color: #d12222;
          font-size: 18px;
          font-weight: bold;
          text-decoration: underline;
          margin-bottom: 10px;
          font-family: 'Tiro Devanagari Hindi', serif;
        }
        
        .terms-list {
          font-family: 'Tiro Devanagari Hindi', serif;
          font-size: 11px;
          color: #000;
          line-height: 1.4;
          font-weight: 500;
        }
        
        .terms-list ol {
          margin: 0;
          padding-left: 15px;
        }
        
        .terms-list li {
          margin-bottom: 3px;
        }

        .footer-hr {
          border-top: 1px solid #d1d5db;
          margin: 10px 30px 5px 30px;
          position: relative;
          z-index: 10;
        }
        
        .footer-contacts {
          display: flex;
          justify-content: space-between;
          padding: 0 30px;
          font-size: 10px;
          font-weight: bold;
          color: #000;
          margin-bottom: 10px;
          position: relative;
          z-index: 10;
        }
        
        .contact-item {
          display: flex;
          align-items: center;
          gap: 4px;
        }

        .icon-red { color: #d12222; font-size: 12px; }
        .icon-blue { color: #1e3a8a; font-size: 12px; }
        .icon-lb { color: #3b82f6; font-size: 12px; }
      </style>
    </head>
    <body>
      <div class="card-wrapper">
        <div class="press-corner">
          <span class="press-text">PRESS</span>
        </div>
        
        <div class="r-no">पंजीकरण संख्या: 547/06T</div>
        
        <div class="header-content">
          <div class="header-top-row">
            ${logoBase64 ? `<img src="${logoBase64}" alt="Logo" class="logo-img" />` : ""}
            <h1 class="main-title">विश्व पत्रकार महासंघ</h1>
          </div>
          <p class="sub-title">(पत्रकारों का वैश्विक पंजीकृत संगठन) का उपक्रम</p>
          <h2 class="tertiary-title">वरिष्ठ नागरिक अधिकार मंच</h2>
          <p class="contact-info">ई-मेल: info.vpm2006@gmail.com | वेबसाइट: vpmh.org</p>
          <p class="contact-info">कार्यालय नंबर: 7084250799, 6393287185</p>
        </div>
        
        <div class="bg-curve-top"></div>
        
        <div class="body-section">
          ${logoBase64 ? `<img src="${logoBase64}" class="watermark" />` : ""}
          
          <div class="photo-box">
            ${
              photoBase64
                ? `<img src="${photoBase64}" alt="Photo" />`
                : `<div class="photo-unavailable">फोटो<br/>उपलब्ध नहीं</div>`
            }
          </div>
          
          <div class="info-list">
            <div class="info-row">
              <div class="info-label">आई कार्ड संख्या</div>
              <div class="info-colon">:</div>
              <div class="info-value">${(membershipId || "").toLowerCase()}</div>
            </div>
            <div class="info-row">
              <div class="info-label">नाम</div>
              <div class="info-colon">:</div>
              <div class="info-value">${nameHi}</div>
            </div>
            <div class="info-row">
              <div class="info-label">पद</div>
              <div class="info-colon">:</div>
              <div class="info-value">${designationHi}</div>
            </div>
            <div class="info-row">
              <div class="info-label">कार्यक्षेत्र</div>
              <div class="info-colon">:</div>
              <div class="info-value">${addressHi}</div>
            </div>
            <div class="info-row">
              <div class="info-label">पता</div>
              <div class="info-colon">:</div>
              <div class="info-value">${addressHi}</div>
            </div>
            <div class="info-row">
              <div class="info-label">मो. नं</div>
              <div class="info-colon">:</div>
              <div class="info-value">${phone || ""}</div>
            </div>
          </div>
        </div>
        
        <div class="signatures-wrapper">
          <div class="signatures-area">
            <img src="${sigBase64}" class="signatures-img" alt="Signatures and Stamps" />
          </div>
          <div class="signatures-titles">
            <div class="sig-title">हस्ता० राष्ट्रीय महासचिव/ट्रस्टी</div>
            <div class="sig-title">हस्ता० राष्ट्रीय अध्यक्ष/संस्थापक</div>
          </div>
        </div>
        
        <div class="hr-line"></div>
        
        <div class="registration-text">
          आज दिनांक <span class="bold-blue">30/11/2006</span> को वही स. <span class="bold-blue">4</span> जिल्द स. <span class="bold-blue">281</span><br/>
          पृष्ठ स. <span class="bold-blue">95</span> से <span class="bold-blue">122</span> पर क्रमांक <span class="bold-blue">547</span> रजिस्ट्रीकृत किया गया है।
        </div>
        
        <div class="validity-container">
          <div class="validity-badge">
            कार्ड वैधता ${validFromStr || "01/01/2026"} से ${validUntilStr || "31/12/2026"} तक
          </div>
        </div>
        
        <div class="terms-section">
          <div class="terms-title">नियम एवं शर्तें</div>
          <div class="terms-list">
            <ol>
              <li>यदि विश्व पत्रकार महासंघ के सदस्य एवं पदाधिकारी हेतु राष्ट्र/समाज व विश्वपत्रकार महासंघ के संविधान के विपरीत एवं अन्य असंवैधानिक कार्यों में लिप्त पाए जाते हैं तो उनकी सदस्यता एवं पद तत्काल स्वतः समाप्त मानी जायेगी। और विश्व पत्रकार महासंघ उचित कार्य करने के लिए अधिकृत मान्य होगा।</li>
              <li>विश्व पत्रकार महासंघ के द्वारा जारी किए गए परिचय पत्र का दुरुपयोग किसी भी स्तर पर नहीं करना होगा। ना ही करने दिया जाएगा।</li>
              <li>कार्ड खो जाने की स्थिति में कार्यालय या नजदीकी पुलिस स्टेशन में सूचित करें।</li>
            </ol>
          </div>
        </div>
        
        <div class="footer-hr"></div>
        <div class="footer-contacts">
          <div class="contact-item"><span class="icon-red">📞</span> 6393287185</div>
          <div class="contact-item"><span class="icon-lb">💬</span> @vmahasangh</div>
          <div class="contact-item"><span class="icon-blue">🟦</span> vishwapatrakarmahasangh</div>
          <div class="contact-item"><span class="icon-blue">▶️</span> vishwapatrakarmahasangh</div>
        </div>
        
      </div>
    </body>
  </html>
  `;
