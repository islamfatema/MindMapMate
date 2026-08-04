import 'package:flutter/material.dart';

class EditToolbar extends StatelessWidget {
  final Function(String) onToolSelected;

  const EditToolbar({super.key, required this.onToolSelected});

  @override
  Widget build(BuildContext context) {
    final tools = [
      "Dress",
      "Hair",
      "Makeup",
      "Background",
      "Beauty",
      "Accessories",
      "Text",
      "Magic",
    ];

    return SizedBox(
      height: 90,
      child: ListView.builder(
        scrollDirection: Axis.horizontal,
        itemCount: tools.length,
        itemBuilder: (_, index) {
          return GestureDetector(
            onTap: () {
              onToolSelected(tools[index]);
            },
            child: Container(
              width: 100,
              margin: const EdgeInsets.all(8),
              decoration: BoxDecoration(
                color: Colors.blueGrey.shade900,
                borderRadius: BorderRadius.circular(18),
              ),
              child: Center(
                child: Text(
                  tools[index],
                  style: const TextStyle(color: Colors.white),
                ),
              ),
            ),
          );
        },
      ),
    );
  }
}
