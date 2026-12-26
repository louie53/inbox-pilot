import type { ReactNode } from "react";
import { Modal, Pressable, StyleSheet } from "react-native";

type Props = {
  onShow?: () => void; // when it is on the screen
  onClose: () => void;
  children: ReactNode;
};

// A dark veil over the page, for the email card and the menu. A tap on it closes them
export function Over({ onShow, onClose, children }: Props) {
  return (
    <Modal
      transparent
      animationType="fade"
      statusBarTranslucent // on Android the veil also goes over the bars at the top and the bottom
      navigationBarTranslucent
      onShow={onShow}
      onRequestClose={onClose} // the back button on Android
    >
      <Pressable
        style={[StyleSheet.absoluteFill, styles.veil]}
        accessible={false} // a screen reader has the close button
        onPress={onClose}
      />
      {children}
    </Modal>
  );
}

const styles = StyleSheet.create({
  veil: { backgroundColor: "rgba(24, 16, 6, 0.45)" },
});
