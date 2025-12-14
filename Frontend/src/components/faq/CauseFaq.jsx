import React from 'react';

const CauseFaq = () => {
    return (
        <>
            <div className="accordion" id="accordionExample">
                <div className="accordion-item">
                    <h2 className="accordion-header" id="headingOne">
                        <button className="accordion-button" type="button" data-bs-toggle="collapse" data-bs-target="#collapseOne" aria-expanded="true" aria-controls="collapseOne">
                            who donor give us lot of money
                        </button>
                    </h2>
                    <div id="collapseOne" className="accordion-collapse collapse show" aria-labelledby="headingOne" data-bs-parent="#accordionExample">
                        <div className="accordion-body">
                            <p>Convallis a vel suspendisse. Accumsan ac volutpat condimentum mollis, etiam urna mattis, ut vel vel lobortis aenean nulla. Dolor dui fusce pellentesque, cras ut nam malesuada fringilla amet eleifend, sodales amet sed nunc pellentesque donec justo. Magna non wisi nulla quisque scelerisque nam. Egestas tellus quia imperdiet in consectetuer sit, tortor sed nulla, dolor facilisis nam mauris non, sapien iaculis vitae tellus. Commodo condimentum tellus</p>
                        </div>
                    </div>
                </div>
                <div className="accordion-item">
                    <h2 className="accordion-header" id="headingTwo">
                        <button className="accordion-button collapsed" type="button" data-bs-toggle="collapse" data-bs-target="#collapseTwo" aria-expanded="false" aria-controls="collapseTwo">
                            can i be volutter for another cause
                        </button>
                    </h2>
                    <div id="collapseTwo" className="accordion-collapse collapse" aria-labelledby="headingTwo" data-bs-parent="#accordionExample">
                        <div className="accordion-body">
                            <p>Convallis a vel suspendisse. Accumsan ac volutpat condimentum mollis, etiam urna mattis, ut vel vel lobortis aenean nulla. Dolor dui fusce pellentesque, cras ut nam malesuada fringilla amet eleifend, sodales amet sed nunc pellentesque donec justo. Magna non wisi nulla quisque scelerisque nam. Egestas tellus quia imperdiet in consectetuer sit, tortor sed nulla, dolor facilisis nam mauris non, sapien iaculis vitae tellus. Commodo condimentum tellus</p>
                        </div>
                    </div>
                </div>
                <div className="accordion-item">
                    <h2 className="accordion-header" id="headingThree">
                        <button className="accordion-button collapsed" type="button" data-bs-toggle="collapse" data-bs-target="#collapseThree" aria-expanded="false" aria-controls="collapseThree">
                            how much money cost total cause
                        </button>
                    </h2>
                    <div id="collapseThree" className="accordion-collapse collapse" aria-labelledby="headingThree" data-bs-parent="#accordionExample">
                        <div className="accordion-body">
                            <p>Convallis a vel suspendisse. Accumsan ac volutpat condimentum mollis, etiam urna mattis, ut vel vel lobortis aenean nulla. Dolor dui fusce pellentesque, cras ut nam malesuada fringilla amet eleifend, sodales amet sed nunc pellentesque donec justo. Magna non wisi nulla quisque scelerisque nam. Egestas tellus quia imperdiet in consectetuer sit, tortor sed nulla, dolor facilisis nam mauris non, sapien iaculis vitae tellus. Commodo condimentum tellus</p>
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
};

export default CauseFaq;