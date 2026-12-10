'use client'
import { IconMinus, IconPlus } from "@/components/site/icons";
import { addToCart, removeFromCart } from "@/lib/features/cart/cartSlice";
import { useDispatch, useSelector } from "react-redux";

const Counter = ({ productId }) => {

    const { cartItems } = useSelector(state => state.cart);

    const dispatch = useDispatch();

    const addToCartHandler = () => {
        dispatch(addToCart({ productId }))
    }

    const removeFromCartHandler = () => {
        dispatch(removeFromCart({ productId }))
    }

    return (
        <div className="inline-flex items-center rounded-full border border-line-strong bg-white text-ink">
            <button type="button" onClick={removeFromCartHandler} className="inline-flex h-11 w-11 items-center justify-center" aria-label="Decrease quantity"><IconMinus size={16} /></button>
            <p className="w-6 text-center text-sm font-medium">{cartItems[productId]}</p>
            <button type="button" onClick={addToCartHandler} className="inline-flex h-11 w-11 items-center justify-center" aria-label="Increase quantity"><IconPlus size={16} /></button>
        </div>
    )
}

export default Counter