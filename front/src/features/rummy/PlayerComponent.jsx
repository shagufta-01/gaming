import React from 'react';
import { motion } from 'framer-motion';

const PlayerComponent = ({ position, player }) => {
    return (
        <motion.div
            className="player"
            style={{ top: position.y, left: position.x }}
            animate={{ scale: [1, 1.2, 1] }}
            transition={{ duration: 0.5, repeat: Infinity }}
        >
            {player}
        </motion.div>
    );
};

export default PlayerComponent;
