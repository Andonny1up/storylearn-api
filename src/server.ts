import envs from './config/env';
import app from './app';

const PORT = Number(process.env.PORT || envs.PORT || 3000);

app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server is running on port ${PORT}`);
});