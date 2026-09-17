import { Text, View } from "react-native";

export default function DashboardScreen() {
  return (
    <View
      style={{
        flex: 1,
        backgroundColor: "#1c0140",
        justifyContent: "center",
        alignItems: "center",
      }}
    >
      <Text
        style={{
          color: "white",
          fontSize: 30,
        }}
      >
        DataShield
      </Text>
    </View>
  );
}
