
import {
  CheckCircle2,
  MapPin,
  Clock,
  Truck,
  Receipt,
} from 'lucide-react'


function OrderSuccessCard({
  order,
  onTrack,
}) {

  if (!order?.order_id || order.order_placed !== true) {
    return null
  }

  return (
    <section className="
      bg-white border border-emerald-200
      rounded-2xl overflow-hidden shadow-sm
    ">

      <div className="
        bg-emerald-50 p-5
        flex flex-col items-center text-center gap-2
      ">

        <CheckCircle2
          size={44}
          className="text-emerald-600"
        />

        <h3 className="
          font-heading text-xl font-bold
          text-emerald-800
        ">
          Order Placed Successfully!
        </h3>

        <p className="text-sm text-emerald-700">
          Your order has been confirmed.
        </p>

      </div>


      <div className="p-4 space-y-4">

        <div className="
          bg-slate-50 rounded-xl p-3
        ">

          <p className="
            text-xs text-app-muted
            flex items-center gap-2
          ">
            <Receipt size={16} />
            Order ID
          </p>

          <p className="
            font-mono text-xs font-semibold
            break-all mt-2
          ">
            {order.order_id}
          </p>

        </div>


        <div className="flex justify-between items-center">

          <span className="text-sm text-app-muted">
            Order Status
          </span>

          <span className="
            bg-emerald-50 text-emerald-700
            rounded-full px-3 py-1
            text-xs font-semibold
          ">
            {order.status}
          </span>

        </div>


        <div className="flex justify-between items-center">

          <span className="text-sm font-semibold">
            Total Amount
          </span>

          <span className="
            text-xl font-bold text-emerald-700
          ">
            ₹{order.total}
          </span>

        </div>


        <div className="
          flex items-center gap-2
          text-sm text-app-muted
        ">
          <Clock size={18} />

          Estimated delivery: {order.eta_minutes} minutes
        </div>


        <div className="
          flex items-start gap-2
          text-sm text-app-muted
        ">
          <MapPin size={18} className="shrink-0" />

          {order.delivery_address}
        </div>


        {typeof onTrack === 'function' && (

          <button
            type="button"
            onClick={() => onTrack(order.order_id)}
            className="
              w-full bg-emerald-700 text-white
              rounded-xl py-3 px-4
              flex items-center justify-center gap-2
              text-sm font-semibold
              hover:bg-emerald-800
            "
          >
            <Truck size={18} />

            Track Order
          </button>

        )}

      </div>

    </section>
  )
}


export default OrderSuccessCard
