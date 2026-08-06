import React from 'react';
import AnimatedSelect from './AnimatedSelect';

// Thin wrapper kept for backward compatibility — now renders the
// modern animated dropdown instead of a native <select>.
const SearchSelect = (props) => <AnimatedSelect {...props} />;

export default SearchSelect;