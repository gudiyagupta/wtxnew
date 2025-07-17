import React, { useState, ChangeEvent, FormEvent, useEffect } from 'react';

// Static imports
import CloseIcon from '../../assets/Close.png';

interface FormValues {
  sort: string;
  experience: string;
  minExperience: string;
  maxExperience: string;
  status: string[];
}

const Filters: React.FC<{
  onClose: () => void;
  setDriverFilterData: (data: any) => void;
  driverFilterData: any;
}> = (props) => {
  const initialFormValues: FormValues = {
    sort: props.driverFilterData.sort,
    experience: props.driverFilterData.experience,
    minExperience: props.driverFilterData.experience.min,
    maxExperience: props.driverFilterData.experience.max,
    status: props.driverFilterData.status,
  };

  const [formValues, setFormValues] = useState<FormValues>(initialFormValues);
  const [isOpen, setIsOpen] = useState<boolean>(false);

  // Load initial values or reset form on modal open/close
  useEffect(() => {
    if (isOpen) {
      setFormValues(initialFormValues);
    }
  }, [isOpen]);

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    const { name, value, type, checked } = e.target;

    if (type === 'checkbox') {
      setFormValues((prevValues) => ({
        ...prevValues,
        status: checked
          ? [...prevValues?.status, value]
          : prevValues?.status?.filter((item) => item !== value),
      }));
    } else if (name === 'experience') {
      const [min, max] = value.split('-');
      setFormValues((prevValues) => ({
        ...prevValues,
        experience: '',
        minExperience: min,
        maxExperience: max,
      }));
    } else {
      setFormValues((prevValues) => ({
        ...prevValues,
        [name]: value,
      }));
    }
  };

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    props.setDriverFilterData({
      vehicleType: null,
      sort: formValues.sort,
      experience: {
        max: formValues.maxExperience,
        min: formValues.minExperience,
      },
      status: formValues.status,
      vehicleStatus: formValues.status,
      search: null,
    });
    setIsOpen(false);
    props.onClose();
  };

  const handleReset = () => {
    setFormValues(initialFormValues);
  };

  return (
    <div>
      <div
        className="modal show d-block"
        style={{ background: ' #00000080', zIndex: 99999 }}
        id="exampleModalCenter"
        role="dialog"
        aria-labelledby="exampleModalCenterTitle"
        aria-hidden="true"
      >
        <div className="modal-dialog modal-dialog-centered" role="document">
          <div className="modal-content position-relative">
            <div
              className="position-absolute"
              style={{ right: '10px', top: '10px' }}
            >
              <img
                src={CloseIcon.src}
                alt="close"
                className="cursor-pointer"
                onClick={props.onClose}
              />
            </div>
            <div className="modal-header">
              <h5 className="modal-header" id="exampleModalLongTitle">
                Filters
              </h5>
            </div>
            <div
              className="modal-body"
              style={{ marginTop: '-20px', padding: '0px 30px' }}
            >
              <form onSubmit={handleSubmit} method="POST">
                <div className="container mb-5">
                  <div
                    className="row"
                    style={{
                      paddingBottom: '20px',
                    }}
                  >
                    <div className="col-md-12 col-lg-12 col-sm-12">
                      <div className="mb-4">
                        <h2 className="sort-title">Sort By</h2>
                        <div className="d-flex flex-column">
                          <div className="form-check form-check-inline mt-2">
                            <input
                              className="form-check-input"
                              type="radio"
                              name="sort"
                              id="inlineRadio1"
                              value="OLD_TO_NEW"
                              checked={formValues.sort === 'OLD_TO_NEW'}
                              onChange={handleChange}
                            />
                            <label
                              className="form-check-label-1"
                              htmlFor="inlineRadio1"
                            >
                              Oldest To Latest
                            </label>
                          </div>
                          <div className="form-check form-check-inline mt-2">
                            <input
                              className="form-check-input"
                              type="radio"
                              name="sort"
                              id="inlineRadio2"
                              value="NEW_TO_OLD"
                              checked={formValues.sort === 'NEW_TO_OLD'}
                              onChange={handleChange}
                            />
                            <label
                              className="form-check-label-1"
                              htmlFor="inlineRadio2"
                            >
                              Latest To Oldest
                            </label>
                          </div>
                        </div>
                      </div>

                      <div className="mb-4">
                        <h2 className="sort-title">Experience (Yrs)</h2>
                        <div className="d-flex flex-column">
                          <div className="form-check form-check-inline mt-2">
                            <input
                              className="form-check-input"
                              type="radio"
                              name="experience"
                              id="inlineRadio3"
                              value="1-5"
                              checked={
                                formValues.minExperience === '1' &&
                                formValues.maxExperience === '5'
                              }
                              onChange={handleChange}
                              // disabled={
                              //   !!formValues.minExperience ||
                              //   !!formValues.maxExperience
                              // }
                            />
                            <label
                              className="form-check-label-1"
                              htmlFor="inlineRadio3"
                            >
                              1-5
                            </label>
                          </div>
                          <div className="form-check form-check-inline mt-2">
                            <input
                              className="form-check-input"
                              type="radio"
                              name="experience"
                              id="inlineRadio4"
                              value="6-10"
                              checked={
                                formValues.minExperience === '6' &&
                                formValues.maxExperience === '10'
                              }
                              onChange={handleChange}
                              // disabled={
                              //   !!formValues.minExperience ||
                              //   !!formValues.maxExperience
                              // }
                            />
                            <label
                              className="form-check-label-1"
                              htmlFor="inlineRadio4"
                            >
                              6-10
                            </label>
                          </div>

                          <div className="form-check form-check-inline mt-2">
                            <input
                              className="form-check-input"
                              type="radio"
                              name="experience"
                              id="inlineRadio5"
                              value="11-15"
                              checked={
                                formValues.minExperience === '11' &&
                                formValues.maxExperience === '15'
                              }
                              onChange={handleChange}
                              // disabled={
                              //   !!formValues.minExperience ||
                              //   !!formValues.maxExperience
                              // }
                            />
                            <label
                              className="form-check-label-1"
                              htmlFor="inlineRadio5"
                            >
                              11-15
                            </label>
                          </div>

                          <div className="form-check form-check-inline mt-2">
                            <input
                              className="form-check-input"
                              type="radio"
                              name="experience"
                              id="inlineRadio6"
                              value="15-100"
                              checked={
                                formValues.minExperience === '15' &&
                                formValues.maxExperience === '100'
                              }
                              onChange={handleChange}
                              // disabled={
                              //   !!formValues.minExperience ||
                              //   !!formValues.maxExperience
                              // }
                            />
                            <label
                              className="form-check-label-1"
                              htmlFor="inlineRadio6"
                            >
                              15+
                            </label>
                          </div>

                          <div className="container mt-3 p-0">
                            <div className="row">
                              <div className="col-md-6 col-xs-12">
                                <input
                                  type="text"
                                  className="form-control mt-3"
                                  placeholder="min"
                                  name="minExperience"
                                  value={formValues.minExperience}
                                  onChange={handleChange}
                                  disabled={!!formValues.experience}
                                />
                              </div>
                              <div className="col-md-6 col-xs-12">
                                <input
                                  type="text"
                                  className="form-control mt-3"
                                  placeholder="max"
                                  name="maxExperience"
                                  value={formValues.maxExperience}
                                  onChange={handleChange}
                                  disabled={!!formValues.experience}
                                />
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>

                      <div className="mb-4">
                        <h2 className="sort-title">Status</h2>
                        <div className="d-flex flex-column">
                          <div className="form-check form-check-inline mt-2">
                            <input
                              className="form-check-input"
                              type="checkbox"
                              name="status"
                              id="inlineRadio3"
                              value="ASSIGNED"
                              defaultChecked={formValues?.status?.includes(
                                'ASSIGNED'
                              )}
                              onChange={handleChange}
                            />
                            <label
                              className="form-check-label-1"
                              htmlFor="inlineRadio7"
                            >
                              Assigned
                            </label>
                          </div>
                          <div className="form-check form-check-inline mt-2">
                            <input
                              className="form-check-input"
                              type="checkbox"
                              name="status"
                              id="inlineRadio4"
                              value="FREE"
                              defaultChecked={formValues?.status?.includes(
                                'FREE'
                              )}
                              onChange={handleChange}
                            />
                            <label
                              className="form-check-label-1"
                              htmlFor="inlineRadio8"
                            >
                              Free
                            </label>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
                <div
                  className="w-100 d-flex"
                  style={{ justifyContent: 'space-between' }}
                >
                  <button
                    type="button"
                    className="btn-internal-4 mb-8"
                    data-dismiss="modal"
                    onClick={handleReset}
                  >
                    Reset
                  </button>
                  <button
                    type="submit"
                    className="btn-internal-5 mb-8"
                    data-dismiss="modal"
                  >
                    Apply
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Filters;
