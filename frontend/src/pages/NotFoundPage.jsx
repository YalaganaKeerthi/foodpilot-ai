import { useNavigate } from 'react-router-dom'
import { Compass, ArrowLeft } from 'lucide-react'

import Button from '../components/common/Button'

function NotFoundPage() {
  const navigate = useNavigate()

  return (
    <div className="
      min-h-[60vh]
      flex flex-col items-center
      justify-center text-center px-4
    ">

      <div className="
        w-24 h-24 rounded-3xl
        bg-brand-100 text-brand-700
        flex items-center justify-center
        mb-6
      ">
        <Compass size={48} />
      </div>

      <h1 className="
        text-7xl font-heading font-extrabold
        text-brand-700
      ">
        404
      </h1>

      <h2 className="
        text-2xl font-heading font-bold mt-4
      ">
        Page Not Found
      </h2>

      <p className="
        text-app-muted max-w-md mt-3
      ">
        The page you are looking for does not
        exist or may have been moved.
      </p>

      <Button
        icon={ArrowLeft}
        className="mt-8"
        onClick={() => navigate('/')}
      >
        Back to Dashboard
      </Button>

    </div>
  )
}

export default NotFoundPage