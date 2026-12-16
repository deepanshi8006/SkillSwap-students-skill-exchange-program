import Button from '../components/ui/Button'
import Container from '../components/ui/Container'
import EmptyState from '../components/ui/EmptyState'

export default function NotFound() {
  return (
    <Container className="py-16">
      <EmptyState
        icon="🧭"
        title="We could not find that page"
        message="The link may be broken or the page may have moved."
        action={<Button to="/">Back to home</Button>}
      />
    </Container>
  )
}
