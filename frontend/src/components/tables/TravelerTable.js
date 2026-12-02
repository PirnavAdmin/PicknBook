/* eslint-disable */
import React, { useState } from "react";
import { FiEdit2, FiSave, FiTrash2, FiX } from "react-icons/fi";
import "../../STYLES/traveller.css";
import { toDisplayDate, toYyyyMmDd } from "../../utils/apiDateFormat";
import {
  COUNTRY_CALLING_CODES,
  combinePhoneNumber,
  splitPhoneNumber,
  validateOptionalTravelerFields,
} from "../../utils/travelerCreation";

const TravelerTable = ({ data, onUpdate, onDelete }) => {
  const [editId, setEditId] = useState(null);
  const [editData, setEditData] = useState({});
  const [editErrors, setEditErrors] = useState({});

  const handleEdit = (row) => {
    const rawPhone = row.mobile || row.phone || row.phoneNo || "";
    const parsedPhone = splitPhoneNumber(rawPhone);
    setEditId(row.id);
    setEditErrors({});
    setEditData({
      ...row,
      email: row.email || "",
      countryCode: parsedPhone.countryCode,
      mobile: parsedPhone.mobile,
      passportNo: row.passportNo || "",
      passportExpiryDate: toYyyyMmDd(row.passportExpiryDate || ""),
    });
  };

  const handleChange = (event) => {
    const { name, value } = event.target;
    const nextValue = name === "passportNo" ? value.toUpperCase() : value;
    setEditData((prev) => {
      const updated = { ...prev, [name]: nextValue };
      if (name === "name") {
        delete updated.firstName;
        delete updated.lastName;
      }
      return updated;
    });
    setEditErrors((prev) => ({
      ...prev,
      [name === "countryCode" ? "mobile" : name]: undefined,
    }));
  };

  const handleSave = () => {
    const validation = validateOptionalTravelerFields(editData);
    if (Object.keys(validation).length > 0) {
      setEditErrors(validation);
      return;
    }

    const email = String(editData.email || "").trim();
    const combinedPhone = combinePhoneNumber(editData.countryCode, editData.mobile);
    const passportNo = String(editData.passportNo || "").trim().toUpperCase();
    const passportExpiryDate = toYyyyMmDd(editData.passportExpiryDate || "");

    onUpdate(editId, {
      ...editData,
      email,
      mobile: combinedPhone,
      phone: combinedPhone,
      phoneNo: combinedPhone,
      passportNo,
      passportExpiryDate,
    });
    setEditId(null);
    setEditErrors({});
  };

  return (
    <div className="table-wrapper">
      <style>{`
        .traveler-table thead, .traveler-table th {
          background: #ff0000 !important;
          background-color: #ff0000 !important;
          background-image: none !important;
          color: #ffffff !important;
        }
      `}</style>
      <table className="traveler-table">
        <thead>
          <tr>
            <th>SR</th>
            <th>NAME</th>
            <th>TYPE</th>
            <th>GENDER</th>
            <th>EMAIL</th>
            <th>MOBILE</th>
            <th>PASSPORT NO.</th>
            <th>PASSPORT EXPIRY</th>
            <th>ACTION</th>
          </tr>
        </thead>
        <tbody>
          {data.length === 0 ? (
            <tr>
              <td colSpan="9" className="table-empty">
                No Data Found
              </td>
            </tr>
          ) : (
            data.map((item, index) => {
              const isEdit = editId === item.id;
              const displayMobile = item.mobile || item.phone || item.phoneNo || "";
              const displayExpiry = item.passportExpiryDate ? toDisplayDate(toYyyyMmDd(item.passportExpiryDate)) : "";
              return (
                <tr key={item.id}>
                  <td className="traveler-sr">{index + 1}</td>
                  <td className="traveler-name">
                    {isEdit ? (
                      <input
                        name="name"
                        value={editData.name || ""}
                        onChange={handleChange}
                        className="input-field"
                      />
                    ) : (
                      item.name
                    )}
                  </td>
                  <td className="traveler-type">{item.type || "Adult"}</td>
                  <td className="traveler-gender">
                    {isEdit ? (
                      <select
                        name="gender"
                        value={editData.gender || ""}
                        onChange={handleChange}
                        className="input-field"
                      >
                        <option value="Male">Male</option>
                        <option value="Female">Female</option>
                        <option value="Other">Other</option>
                      </select>
                    ) : (
                      item.gender
                    )}
                  </td>
                  <td>
                    {isEdit ? (
                      <div className="traveler-table-edit-cell">
                        <input
                          name="email"
                          type="email"
                          placeholder="Optional"
                          value={editData.email || ""}
                          onChange={handleChange}
                          className="input-field"
                        />
                        {editErrors.email && <p className="error-text">{editErrors.email}</p>}
                      </div>
                    ) : (
                      item.email || "—"
                    )}
                  </td>
                  <td>
                    {isEdit ? (
                      <div className="traveler-table-edit-cell">
                        <div className="traveler-phone-group traveler-phone-group--compact">
                          <select
                            name="countryCode"
                            aria-label="Country Code"
                            value={editData.countryCode || "+91"}
                            onChange={handleChange}
                            className="input-field traveler-country-code-select"
                          >
                            {COUNTRY_CALLING_CODES.map((entry) => (
                              <option key={entry.code} value={entry.code}>
                                {entry.code}
                              </option>
                            ))}
                          </select>
                          <input
                            name="mobile"
                            type="tel"
                            inputMode="numeric"
                            placeholder="Optional"
                            value={editData.mobile || ""}
                            onChange={handleChange}
                            className="input-field traveler-mobile-input"
                          />
                        </div>
                        {editErrors.mobile && <p className="error-text">{editErrors.mobile}</p>}
                      </div>
                    ) : (
                      displayMobile || "—"
                    )}
                  </td>
                  <td>
                    {isEdit ? (
                      <div className="traveler-table-edit-cell">
                        <input
                          name="passportNo"
                          type="text"
                          maxLength={20}
                          placeholder="Optional"
                          value={editData.passportNo || ""}
                          onChange={handleChange}
                          className="input-field"
                        />
                        {editErrors.passportNo && <p className="error-text">{editErrors.passportNo}</p>}
                      </div>
                    ) : (
                      item.passportNo || "—"
                    )}
                  </td>
                  <td>
                    {isEdit ? (
                      <div className="traveler-table-edit-cell">
                        <input
                          name="passportExpiryDate"
                          type="date"
                          value={editData.passportExpiryDate || ""}
                          onChange={handleChange}
                          className="input-field"
                        />
                        {editErrors.passportExpiryDate && <p className="error-text">{editErrors.passportExpiryDate}</p>}
                      </div>
                    ) : (
                      displayExpiry || "—"
                    )}
                  </td>
                  <td>
                    {!isEdit ? (
                      <div className="traveler-actions-wrap">
                        <button
                          onClick={() => handleEdit(item)}
                          className="traveler-btn-edit"
                          type="button"
                          title="Edit"
                        >
                          <FiEdit2 size={13} />
                        </button>
                        <button
                          onClick={() => onDelete(item.id)}
                          className="traveler-btn-delete"
                          type="button"
                          title="Delete"
                        >
                          <FiTrash2 size={13} />
                        </button>
                      </div>
                    ) : (
                      <div className="traveler-actions-wrap">
                        <button
                          onClick={handleSave}
                          className="icon-btn icon-save"
                          type="button"
                          title="Save"
                        >
                          <FiSave />
                        </button>
                        <button
                          onClick={() => {
                            setEditId(null);
                            setEditErrors({});
                          }}
                          className="icon-btn icon-cancel"
                          type="button"
                          title="Cancel"
                        >
                          <FiX />
                        </button>
                      </div>
                    )}
                  </td>
                </tr>
              );
            })
          )}
        </tbody>
      </table>
    </div>
  );
};

export default TravelerTable;
