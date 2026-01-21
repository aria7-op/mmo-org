const fs = require('fs');
const path = require('path');

const filePath = './src/components/header/Navbar.jsx';
let content = fs.readFileSync(filePath, 'utf8');

// Replace dropdownMenu styles
const oldStyle = `    dropdownMenu: {
        position: 'fixed',
        top: '185px',
        left: '0',
        transform: 'none',
        width: '100%',
        backgroundColor: '#ffffff',
        borderBottom: '2px solid #0f68bb',
        padding: '40px 60px',
        marginTop: '0',
        boxShadow: '0 10px 40px rgba(0, 0, 0, 0.15)',
        opacity: 0,
        visibility: 'hidden',
        transition: 'all 0.3s ease',
        display: 'flex',
        flexDirection: 'row',
        alignItems: 'flex-start',
        justifyContent: 'center',
        gap: '60px',
        zIndex: 9999,
        textAlign: 'left',
    },`;

const newStyle = `    dropdownMenu: {
        position: 'fixed',
        top: '185px',
        left: '0',
        transform: 'none',
        width: '100%',
        backgroundColor: '#ffffff',
        borderBottom: '2px solid #0f68bb',
        padding: '40px 60px',
        marginTop: '0',
        boxShadow: '0 10px 40px rgba(0, 0, 0, 0.15)',
        opacity: 0,
        visibility: 'hidden',
        transition: 'all 0.3s ease',
        display: 'grid',
        gridAutoFlow: 'column',
        gridAutoColumns: 'minmax(200px, auto)',
        alignItems: 'flex-start',
        justifyContent: 'start',
        gap: '60px',
        zIndex: 9999,
        textAlign: 'left',
    },`;

content = content.replace(oldStyle, newStyle);

fs.writeFileSync(filePath, content, 'utf8');
console.log('Updated dropdownMenu styles');
