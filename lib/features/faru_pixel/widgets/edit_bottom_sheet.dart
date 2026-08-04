import 'package:flutter/material.dart';

class EditBottomSheet extends StatelessWidget {
  final String title;
  final List<String> options;
  final Function(String) onSelected;

  const EditBottomSheet({
    super.key,
    required this.title,
    required this.options,
    required this.onSelected,
  });

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: const EdgeInsets.all(20),
      height: 420,
      decoration: const BoxDecoration(
        color: Color(0xff161B2F),
        borderRadius: BorderRadius.vertical(top: Radius.circular(25)),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text(
            title,
            style: const TextStyle(
              color: Colors.white,
              fontSize: 24,
              fontWeight: FontWeight.bold,
            ),
          ),

          const SizedBox(height: 20),

          Expanded(
            child: GridView.builder(
              itemCount: options.length,
              gridDelegate: const SliverGridDelegateWithFixedCrossAxisCount(
                crossAxisCount: 2,
                childAspectRatio: 2.5,
                crossAxisSpacing: 12,
                mainAxisSpacing: 12,
              ),
              itemBuilder: (_, index) {
                return ElevatedButton(
                  onPressed: () {
                    Navigator.pop(context);
                    onSelected(options[index]);
                  },
                  child: Text(options[index]),
                );
              },
            ),
          ),
        ],
      ),
    );
  }
}
