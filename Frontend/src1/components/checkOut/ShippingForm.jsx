import React from 'react';

const ShippingForm = () => {

    const handleForm = (event) => {
        event.preventDefault()
        event.target.reset()
    }

    return (
        <>
            <div className="billing-form shipping-details">
                <h2>shpping details</h2>
                <form onSubmit={handleForm}>
                    <input type="text" placeholder="First Name *" name='firstName' autoComplete='off' required />
                    <input type="text" placeholder="Last Name *" name='lastName' autoComplete='off' required />
                    <input type="text" placeholder="Company Name " name='company' autoComplete='off' required />
                    <input type="email" placeholder="Email Address" name='email' autoComplete='off' required />
                    <input type="text" placeholder="Address" name='address' autoComplete='off' required />
                    <div className="one-column-single">
                        <div className="row">
                            <div className="col-md-6 two-column-input">
                                <input type="text" placeholder="City" name='city' />
                            </div>
                            <div className="col-md-6 two-column-input">
                                <div className="select-arrow">
                                    <div className="select-arrow">
                                        <select name='country' autoComplete='true'>
                                            <option value="select country">select country</option>
                                            <option value="IRQ">Iraq</option>
                                            <option value="IRL">Ireland</option>
                                            <option value="IMN">Isle of Man</option>
                                            <option value="ITA">Italy</option>
                                            <option value="JAM">Jamaica</option>
                                            <option value="JPN">Japan</option>
                                            <option value="JEY">Jersey</option>
                                            <option value="JOR">Jordan</option>
                                            <option value="KAZ">Kazakhstan</option>
                                            <option value="KEN">Kenya</option>
                                            <option value="KIR">Kiribati</option>
                                        </select>
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div className="one-column-single">
                            <div className="row">
                                <div className="col-md-6 two-column-input">
                                    <input type="text" placeholder="Zip/Postal Code" autoComplete='off' name='zip' required />
                                </div>
                                <div className="col-md-6 two-column-input">
                                    <input type="text" placeholder="Phone" name='phone' autoComplete='off' required />
                                </div>
                            </div>
                        </div>
                    </div>
                </form>
            </div>
        </>
    );
};

export default ShippingForm;