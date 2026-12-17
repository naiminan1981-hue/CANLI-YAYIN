import '@livekit/components-styles';

export const metadata = {
  title: 'Canlı Yayın & Sohbet',
  description: 'Özel Ekran Paylaşımı ve Sesli Sohbet Odası',
};

export default function RootLayout({ children }) {
  return (
    <html lang="tr">
      <body style={{ margin: 0, backgroundColor: '#111', color: '#fff', fontFamily: 'sans-serif' }}>
        {children}
      </body>
    </html>
  );
}
