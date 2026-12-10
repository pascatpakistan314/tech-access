'use client'
import { IconClose } from "@/components/site/icons"
import { useState } from "react"
import { toast } from "react-hot-toast"
import { useDispatch } from "react-redux"
import { addAddress } from "@/lib/features/address/addressSlice"

const emptyAddress = {
    name: '',
    email: '',
    phone: '',
    street: '',
    city: '',
    state: '',
    zip: '',
    country: 'Pakistan',
}

const AddressModal = ({ setShowAddressModal, onAdded }) => {

    const dispatch = useDispatch()
    const [address, setAddress] = useState(emptyAddress)

    const handleAddressChange = (e) => {
        setAddress({
            ...address,
            [e.target.name]: e.target.value
        })
    }

    const handleSubmit = async (e) => {
        e.preventDefault()
        const saved = { ...address, country: 'Pakistan', id: crypto.randomUUID() }
        dispatch(addAddress(saved))
        onAdded?.(saved)
        setShowAddressModal(false)
    }

    return (
        <form onSubmit={e => toast.promise(handleSubmit(e), { loading: 'Adding Address...' })} className="fixed inset-0 z-50 bg-white/60 backdrop-blur h-screen flex items-center justify-center">
            <div className="flex flex-col gap-5 text-body w-full max-w-sm mx-6">
                <h2 className="text-3xl ">Add New <span className="font-semibold">Address</span></h2>
                <input name="name" onChange={handleAddressChange} value={address.name} className="field" type="text" placeholder="Full name" autoComplete="name" required />
                <input name="email" onChange={handleAddressChange} value={address.email} className="field" type="email" placeholder="Email address" autoComplete="email" required />
                <input name="phone" onChange={handleAddressChange} value={address.phone} className="field" type="tel" placeholder="Phone" autoComplete="tel" required />
                <input name="street" onChange={handleAddressChange} value={address.street} className="field" type="text" placeholder="Address" autoComplete="street-address" required />
                <div className="flex gap-4">
                    <input name="city" onChange={handleAddressChange} value={address.city} className="field" type="text" placeholder="City" autoComplete="address-level2" required />
                    <input name="state" onChange={handleAddressChange} value={address.state} className="field" type="text" placeholder="Province" autoComplete="address-level1" required />
                </div>
                <input name="zip" onChange={handleAddressChange} value={address.zip} className="field" type="text" placeholder="Postal code (optional)" autoComplete="postal-code" />
                <p className="text-sm text-muted">Country: Pakistan</p>
                <button className="btn btn-primary">SAVE ADDRESS</button>
            </div>
            <IconClose size={30} className="absolute top-5 right-5 text-muted hover:text-body cursor-pointer" onClick={() => setShowAddressModal(false)} />
        </form>
    )
}

export default AddressModal
