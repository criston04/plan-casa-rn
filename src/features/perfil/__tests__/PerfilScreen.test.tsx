import { fireEvent, screen } from '@testing-library/react-native';

import { createFakeRepositories } from '../../../test/fakeRepositories';
import { renderWithProviders } from '../../../test/renderWithProviders';
import { PerfilScreen } from '../PerfilScreen';

describe('PerfilScreen', () => {
  it('guarda el perfil y muestra la meta diaria', async () => {
    const repositories = createFakeRepositories();
    await renderWithProviders(<PerfilScreen />, repositories);

    await fireEvent.changeText(await screen.findByLabelText('Nombre'), 'José');
    await fireEvent.changeText(screen.getByLabelText('Edad'), '26');
    await fireEvent.changeText(screen.getByLabelText('Talla (cm)'), '175');
    await fireEvent.changeText(screen.getByLabelText('Peso actual (kg)'), '80');
    await fireEvent.changeText(screen.getByLabelText('Peso meta (kg)'), '72');
    await fireEvent.press(screen.getByRole('radio', { name: 'moderado' }));
    await fireEvent.press(screen.getByRole('button', { name: 'Guardar perfil' }));

    expect(await screen.findByText('Perfil guardado.')).toBeOnTheScreen();
    expect(await repositories.profile.get()).toMatchObject({ name: 'José', activity: 'moderado', goalWeightKg: 72 });
    expect(screen.getByText('META DIARIA')).toBeOnTheScreen();
    expect(screen.getByText('72 kg')).toBeOnTheScreen();
  });

  it('indica dónde se guardan los datos', async () => {
    await renderWithProviders(<PerfilScreen />);
    expect(await screen.findByText('Tus datos se guardan en este teléfono.')).toBeOnTheScreen();
  });

  it('no guarda si faltan datos', async () => {
    const repositories = createFakeRepositories();
    await renderWithProviders(<PerfilScreen />, repositories);
    await fireEvent.press(await screen.findByRole('button', { name: 'Guardar perfil' }));

    expect(screen.getByText('Ingresa tu nombre.')).toBeOnTheScreen();
    expect(await repositories.profile.get()).toBeNull();
  });
});
