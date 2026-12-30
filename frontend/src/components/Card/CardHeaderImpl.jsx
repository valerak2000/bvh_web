import React from 'react';
import PropTypes from 'prop-types';
import { useTheme } from '@mui/material/styles';
import MuiCardHeader from '@mui/material/CardHeader';

function CardHeaderImpl(props) {
    const { title, subheader, slotProps: slotPropsProp, sx: sxProp, ...other } = props;
    const theme = useTheme();
    const card = theme?.app?.card || {};

    const slotProps = {
        title: card.titleTypography,
        subheader: card.subheaderTypography,
        ...slotPropsProp
    };
    const sx = sxProp ?? card.title;

    return (
        <MuiCardHeader
            title={title}
            subheader={subheader}
            slotProps={slotProps}
            sx={sx}
            {...other}
        />
    );
}

CardHeaderImpl.propTypes = {
    //title: PropTypes.string.isRequired,
};

export default CardHeaderImpl;
