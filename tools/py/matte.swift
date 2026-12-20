// cut-out masks with Apple Vision, one grey PNG per JPG:  matte <in dir> <out dir> person|object
import AppKit; import CoreImage; import Vision
let a = CommandLine.arguments, fm = FileManager.default, ctx = CIContext(), grey = CGColorSpaceCreateDeviceGray()
let files = try fm.contentsOfDirectory(atPath: a[1]).filter { $0.hasSuffix(".jpg") }.sorted()
try fm.createDirectory(atPath: a[2], withIntermediateDirectories: true)
let person = VNGeneratePersonSegmentationRequest(); person.qualityLevel = .accurate; person.outputPixelFormat = kCVPixelFormatType_OneComponent8
let seq = VNSequenceRequestHandler()
for f in files { try autoreleasepool {
  let img = CIImage(contentsOf: URL(fileURLWithPath: a[1] + "/" + f))!; var out = CIImage(color: .black).cropped(to: img.extent)
  if a[3] == "person" { try seq.perform([person], on: img)
    if let b = person.results?.first?.pixelBuffer { let m = CIImage(cvPixelBuffer: b); out = m.transformed(by: CGAffineTransform(scaleX: img.extent.width / m.extent.width, y: img.extent.height / m.extent.height)) } }
  else { let h = VNImageRequestHandler(ciImage: img), r = VNGenerateForegroundInstanceMaskRequest(); try h.perform([r])
    if let o = r.results?.first { out = CIImage(cvPixelBuffer: try o.generateScaledMaskForImage(forInstances: o.allInstances, from: h)) } }
  try ctx.writePNGRepresentation(of: out.cropped(to: img.extent), to: URL(fileURLWithPath: a[2] + "/" + f.replacingOccurrences(of: ".jpg", with: ".png")), format: .L8, colorSpace: grey)
} }
