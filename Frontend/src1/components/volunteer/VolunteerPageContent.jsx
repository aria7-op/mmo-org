import React from 'react';
import VolunteerV1Data from '../../jsonData/VolunteerV1Data.json'
import SingleVolunteer from './SingleVolunteer';

const VolunteerPageContent = () => {
    return (
        <>
            <div className="team-sec pt-120 pb-50">
                <div className="container">
                    <div className="row">
                        {VolunteerV1Data.map(team =>
                            <div className="col-lg-3 col-md-6 col-12" key={team.id}>
                                <SingleVolunteer team={team} />
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </>
    );
};

export default VolunteerPageContent;