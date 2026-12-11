import Footer from '@/components/layout/Footer'
import Badge from '@/components/contact/Badge'
import BigEmail from '@/components/contact/BigEmail'
import SeoulClock from '@/components/contact/SeoulClock'

export const metadata = { title: 'Contact | JJI-MO' }

/* 소셜 주소가 정해지면 href 를 채우세요 (비어 있으면 링크 없이 글자만) */
const SOCIALS: { label: string; href: string }[] = [
  { label: 'Instagram', href: '' },
  { label: 'Behance', href: '' },
  { label: 'Twitter(X)', href: '' },
]

/*
  Contact — 화면 가운데 아주 큰 이메일 하나가 주인공
  (Contact) 라벨 + 짧은 안내 → 큰 이메일(글자 롤 · 클릭 복사) → 4칸 정보(Social · Project · Response · Seoul)
  오른쪽 위에는 명찰이 매달려 흔들림 (누르면 뒤집힘)
*/
export default function ContactPage() {
  return (
    <>
      <section className="ct2 page-enter">
        <div className="ct2-badge"><Badge /></div>

        <header className="ct2-top">
          <p className="ab-label">(Contact)</p>
          <p className="ct2-lead">프로젝트 문의, 협업 제안,<br />또는 단순한 인사도 환영합니다.</p>
        </header>

        <BigEmail email="mo@jji.kr" />

        <div className="ct2-grid">
          <div className="ct2-cell">
            <p className="ct2-k">(01) Social</p>
            <ul>
              {SOCIALS.map(s => (
                <li key={s.label}>{s.href
                  ? <a href={s.href} target="_blank" rel="noopener noreferrer">{s.label} <i aria-hidden="true">↗</i></a>
                  : <span>{s.label}</span>}</li>
              ))}
            </ul>
          </div>
          <div className="ct2-cell">
            <p className="ct2-k">(02) Project</p>
            <a href="https://req.jji.kr" target="_blank" rel="noopener noreferrer" className="ct2-req">Project Request <i aria-hidden="true">↗</i></a>
          </div>
          <div className="ct2-cell">
            <p className="ct2-k">(03) Response</p>
            <p className="ct2-v">일반적으로 24시간 이내에<br />회신드립니다.</p>
          </div>
          <div className="ct2-cell">
            <p className="ct2-k">(04) Seoul, KR</p>
            <p className="ct2-v"><SeoulClock /></p>
          </div>
        </div>
      </section>
      <Footer />
    </>
  )
}
