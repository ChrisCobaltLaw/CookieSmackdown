import './styles.css';

export const metadata = {
  title: 'Cookie Smackdown | Cobalt LLP',
  description: 'Cookie Smackdown, hosted by Cobalt LLP'
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <header className="site-header">
          <div className="site-header-inner">
            <img src="/logo.png" alt="Cobalt LLP logo" className="site-logo" />
            <div>
              <div className="eyebrow">Hosted by Cobalt LLP</div>
              <div className="site-title">Cookie Smackdown</div>
            </div>
          </div>
        </header>
        {children}
      </body>
    </html>
  );
}
