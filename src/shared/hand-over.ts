/** Gives the learner a file: through the share sheet on the phone, as a download elsewhere. */
export async function handOver(file: File): Promise<void> {
	// A computer that can share still expects a download.
	if (matchMedia("(pointer: coarse)").matches && navigator.canShare?.({ files: [file] })) {
		// Closing the share sheet is not a failure.
		await navigator.share({ files: [file] }).catch(() => {});
		return;
	}
	const link = document.createElement("a");
	link.href = URL.createObjectURL(file);
	link.download = file.name;
	link.click();
	setTimeout(() => URL.revokeObjectURL(link.href), 10_000);
}
