import React from 'react';
import Grid from '@mui/material/Grid';

function GridContainer({ children, ...rest }) {
    return (
        <Grid
            container
            {...rest}
            sx={{
                width: 'unset'
            }}
        >
            {children}
        </Grid>
    );
}

export default GridContainer;
