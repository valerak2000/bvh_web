import React from 'react';
import PropTypes from 'prop-types';
import moment from 'moment';
import 'moment/locale/ru';
import { useTheme } from '@mui/material/styles';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Typography from '@mui/material/Typography';
import { DataGrid } from '@mui/x-data-grid';

import CardHeader from '../../../components/Card/CardHeaderImpl.jsx';
import { dataGridSx } from '../../../components/Table/dataGridStyles.js';

const dateVacancy = new Date();

const vacancys = [
    //['1', 'экскаваторщик', 'знать мат часть']
];

const columns = [
    { field: 'number', headerName: '№', flex: 1, sortable: true },
    { field: 'vacancy', headerName: 'Вакансия', flex: 2, sortable: true },
    { field: 'requirements', headerName: 'Требования', flex: 4, sortable: true }
];

const rows = vacancys.map((row, index) => ({
    id: index,
    number: row[0],
    vacancy: row[1],
    requirements: row[2]
}));

function VacanciesView(props) {
    const theme = useTheme();
    const { card } = theme.app;
    const formatedDateVacancy = moment().format('LL');

    return (
        <Card square={true} sx={card}>
            <CardHeader title="Вакансии" {...props} />
            <CardContent sx={card.text}>
                {vacancys.length > 0 ? (
                    <React.Fragment key="vacancy_table">
                        <Typography
                            variant="body1"
                            color="textSecondary"
                            sx={{ margin: 'auto auto auto 2rem' }}
                        >
                            По состоянию на {formatedDateVacancy}
                        </Typography>
                        <DataGrid
                            rows={rows}
                            columns={columns}
                            autoHeight
                            disableColumnMenu
                            hideFooter
                            sx={dataGridSx(theme, 'primary')}
                        />
                    </React.Fragment>
                ) : (
                    <Typography
                        variant="body1"
                        color="textSecondary"
                        sx={{ margin: 'auto auto auto 2rem' }}
                    >
                        Вакансии отсутствуют.
                    </Typography>
                )}
            </CardContent>
        </Card>
    );
}

VacanciesView.propTypes = {
    theme: PropTypes.object.isRequired
};

export default VacanciesView;
