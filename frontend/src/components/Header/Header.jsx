import React from 'react';
import PropTypes from 'prop-types';
import { Link } from 'react-router';
import { useTheme } from '@mui/material/styles';
import AppBar from '@mui/material/AppBar';
import Toolbar from '@mui/material/Toolbar';
import Button from '@mui/material/Button';

import LoginControl from '../../views/LoginControl';
import SiteMenu from '../../views/SiteMenu';

const bvhLogo = '/static/images/logo_bvh_boos.png';

const Header = (props) => {
    const { isAuthenticated, ...rest } = props;
    const theme = useTheme();

    // Получаем appBar из темы
    const appBar = theme?.app?.header?.appBar || {};
    const toolbar = appBar?.toolbar || {};
    const logo = toolbar?.logo || {};
    const menu = toolbar?.menu || {};
    const login = appBar?.login || {};

    return (
        <AppBar position="static" sx={appBar}>
            <Toolbar sx={toolbar}>
                <Button disableRipple component={Link} to="/" sx={logo}>
                    <img src={bvhLogo} alt="Главная" style={logo?.picture} />
                </Button>
                <SiteMenu style={menu} {...rest} />
                <LoginControl isAuthenticated={isAuthenticated} style={login} {...rest} />
            </Toolbar>
        </AppBar>
    );
};

Header.propTypes = {
    isAuthenticated: PropTypes.bool.isRequired
};

export default Header;
