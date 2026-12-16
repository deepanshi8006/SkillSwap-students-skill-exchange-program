import { Link } from 'react-router-dom'
import Avatar from '../components/ui/Avatar'
import Button from '../components/ui/Button'
import Card from '../components/ui/Card'
import Container from '../components/ui/Container'
import SkillTag from '../components/ui/SkillTag'
import useAuth from '../hooks/useAuth'
import { ctaBanner, features, hero, popularCategories, steps } from '../data/siteContent'

function SwapPerson({ person, variant }) {
  return (
    <div className="flex items-center gap-3 rounded-lg border border-slate-200 bg-white p-3">
      <Avatar name={person.name} id={person.id} />
      <div>
        <p className="font-semibold text-slate-900">{person.name}</p>
        <p className="mt-0.5 flex items-center gap-1.5 text-sm text-slate-600">
          teaches <SkillTag skill={{ name: person.skill }} variant={variant} />
        </p>
      </div>
    </div>
  )
}

// The one bold element of the page: it shows the product's idea in a single picture.
function HeroSwapCard() {
  const { left, right, note } = hero.example
  return (
    <Card className="mx-auto w-full max-w-md shadow-lg" padding="p-6">
      <div className="space-y-2">
        <SwapPerson person={left} variant="offered" />
        <div className="flex justify-center text-2xl text-brand-600" aria-hidden="true">
          ⇄
        </div>
        <SwapPerson person={right} variant="wanted" />
      </div>
      <p className="mt-4 rounded-lg bg-slate-50 p-3 text-sm text-slate-600">{note}</p>
    </Card>
  )
}

export default function Landing() {
  const { isAuthenticated } = useAuth()

  return (
    <>
      {/* Hero */}
      <section className="bg-linear-to-b from-brand-50 to-white">
        <Container className="grid items-center gap-12 py-16 lg:grid-cols-2 lg:py-24">
          <div>
            <span className="inline-flex rounded-full bg-brand-100 px-3 py-1 text-sm font-medium text-brand-700">
              {hero.badge}
            </span>
            <h1 className="mt-5 text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl">
              {hero.title}
            </h1>
            <p className="mt-5 max-w-xl text-lg text-slate-600">{hero.subtitle}</p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Button to={isAuthenticated ? '/dashboard' : '/register'} size="lg">
                {isAuthenticated ? 'Open dashboard' : 'Create free account'}
              </Button>
              <Button to="/explore" variant="secondary" size="lg">
                Browse students
              </Button>
            </div>
          </div>
          <HeroSwapCard />
        </Container>
      </section>

      {/* How it works: a real sequence, so the steps are numbered */}
      <section className="py-16">
        <Container>
          <h2 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            How a swap works
          </h2>
          <ol className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {steps.map((step, index) => (
              <li key={step.title}>
                <Card className="h-full">
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-brand-600 text-sm font-semibold text-white">
                    {index + 1}
                  </span>
                  <h3 className="mt-4 font-semibold text-slate-900">{step.title}</h3>
                  <p className="mt-1 text-sm text-slate-600">{step.text}</p>
                </Card>
              </li>
            ))}
          </ol>
        </Container>
      </section>

      {/* Features */}
      <section className="border-y border-slate-200 bg-white py-16">
        <Container>
          <h2 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Built around fair exchanges
          </h2>
          <div className="mt-8 grid gap-6 sm:grid-cols-2">
            {features.map((feature) => (
              <div key={feature.title} className="flex gap-4">
                <span
                  className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-accent-50 text-xl"
                  aria-hidden="true"
                >
                  {feature.icon}
                </span>
                <div>
                  <h3 className="font-semibold text-slate-900">{feature.title}</h3>
                  <p className="mt-1 text-sm text-slate-600">{feature.text}</p>
                </div>
              </div>
            ))}
          </div>
        </Container>
      </section>

      {/* Categories */}
      <section className="py-16">
        <Container>
          <h2 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Start with a category
          </h2>
          <p className="mt-2 text-slate-600">Jump straight to students who teach or want to learn it.</p>
          <div className="mt-6 flex flex-wrap gap-3">
            {popularCategories.map((category) => (
              <Link
                key={category}
                to={`/explore?search=${encodeURIComponent(category)}`}
                className="rounded-full border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:border-brand-300 hover:bg-brand-50 hover:text-brand-700"
              >
                {category}
              </Link>
            ))}
          </div>
        </Container>
      </section>

      {/* Final call to action */}
      <section className="pb-16">
        <Container>
          <div className="rounded-2xl bg-brand-700 px-6 py-12 text-center sm:px-12">
            <h2 className="text-2xl font-bold text-white sm:text-3xl">{ctaBanner.title}</h2>
            <p className="mx-auto mt-2 max-w-xl text-brand-100">{ctaBanner.text}</p>
            <div className="mt-6">
              <Button to={isAuthenticated ? '/explore' : '/register'} variant="light" size="lg">
                {isAuthenticated ? 'Find a student' : 'Create free account'}
              </Button>
            </div>
          </div>
        </Container>
      </section>
    </>
  )
}
