import static com.kms.katalon.core.checkpoint.CheckpointFactory.findCheckpoint
import static com.kms.katalon.core.testcase.TestCaseFactory.findTestCase
import static com.kms.katalon.core.testdata.TestDataFactory.findTestData
import static com.kms.katalon.core.testobject.ObjectRepository.findTestObject
import static com.kms.katalon.core.testobject.ObjectRepository.findWindowsObject
import com.kms.katalon.core.checkpoint.Checkpoint as Checkpoint
import com.kms.katalon.core.cucumber.keyword.CucumberBuiltinKeywords as CucumberKW
import com.kms.katalon.core.llm.keyword.LlmKeywords as LLM
import com.kms.katalon.core.mobile.keyword.MobileBuiltInKeywords as Mobile
import com.kms.katalon.core.model.FailureHandling as FailureHandling
import com.kms.katalon.core.testcase.TestCase as TestCase
import com.kms.katalon.core.testdata.TestData as TestData
import com.kms.katalon.core.testng.keyword.TestNGBuiltinKeywords as TestNGKW
import com.kms.katalon.core.testobject.TestObject as TestObject
import com.kms.katalon.core.webservice.keyword.WSBuiltInKeywords as WS
import com.kms.katalon.core.webui.keyword.WebUiBuiltInKeywords as WebUI
import com.kms.katalon.core.windows.keyword.WindowsBuiltinKeywords as Windows
import internal.GlobalVariable as GlobalVariable
import org.openqa.selenium.Keys as Keys

WebUI.openBrowser(null)

WebUI.navigateToUrl('https://capstone-project-rho-sandy.vercel.app/')

WebUI.setText(findTestObject('tambah_stok_berhasil/Page_Capcinku/input_namacontoh.com'), 'admin@gmail.com')

WebUI.setEncryptedText(findTestObject('tambah_stok_berhasil/Page_Capcinku/input_Masukkan kata sandi'), 'hUKwJTbofgPU9eVlw/CnDQ==')

WebUI.sendKeys(findTestObject('tambah_stok_berhasil/Page_Capcinku/input_Masukkan kata sandi'), Keys.chord(Keys.ENTER))

WebUI.click(findTestObject('tambah_stok_berhasil/Page_Capcinku/a_Stok  Menu'))

WebUI.click(findTestObject('tambah_stok_berhasil/Page_Capcinku/button_Tambah Stok'))

WebUI.setText(findTestObject('tambah_stok_berhasil/Page_Capcinku/input_Jumlah Cincau Masuk (gr)'), '12')

WebUI.setText(findTestObject('tambah_stok_berhasil/Page_Capcinku/input_Tgl Kedaluwarsa'), '2026-12-29')

String targetDate = '2026-12-29'

String js = """
    const input = document.getElementById('tgl-exp-baru');

    if (!input) {
        throw new Error('Tanggal kedaluwarsa input tidak ditemukan');
    }

    const setter = Object.getOwnPropertyDescriptor(
        HTMLInputElement.prototype,
        'value'
    ).set;

    setter.call(input, '${targetDate}');

    input.dispatchEvent(
        new Event('input', { bubbles: true })
    );

    input.dispatchEvent(
        new Event('change', { bubbles: true })
    );

    return input.value;
"""

WebUI.executeJavaScript(js, null)

String actualDate = WebUI.executeJavaScript(
	"return document.getElementById('tgl-exp-baru').value;",
	null
).toString()

WebUI.verifyEqual(actualDate, targetDate)

WebUI.setText(findTestObject('tambah_stok_berhasil/Page_Capcinku/input_Contoh_ Produksi pagi _ kiriman supplier'), 'tes berhasillll')

WebUI.click(findTestObject('tambah_stok_berhasil/Page_Capcinku/button_Simpan Stok'))

WebUI.click(findTestObject('tambah_stok_berhasil/Page_Capcinku/svg_w-4 h-4'))

WebUI.takeFullPageScreenshot()

WebUI.closeBrowser()

