import React from "react";
import { useSelector } from "react-redux";
import languageData from "../../lib/lang.config.json";
import "./spin.styles.css";

const Spin = ({
  borderSize,
  spinStyles,
  spnningRole,
  className,
  position,
  ...rest
}) => {
  const { webSettingData } = useSelector((state) => state.busLists);
  const classes = [`spinner-border ${spinStyles} ${borderSize} ${className}`];

  return (
    <>
      {position ? (
        <div className={position}>
          <div className={classes} role={spnningRole} {...rest}>
            <span className="visually-hidden">
              {languageData?.loading_text[webSettingData?.language]}
            </span>
          </div>
        </div>
      ) : (
        <div className={classes} role={spnningRole} {...rest}>
          <span className="visually-hidden">
            {languageData?.loading_text[webSettingData?.language]}
          </span>
        </div>
      )}
    </>
  );
};

export default Spin;
