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

WebUI.openBrowser('https://capstone-project-rho-sandy.vercel.app/')

WebUI.switchToWindowTitle('Capcinku')

WebUI.setText(findTestObject('transaksi_tunai_berhasil/Page_Capcinku/input_namacontoh.com'), 'karyawan@gmail.com')

WebUI.setEncryptedText(findTestObject('transaksi_tunai_berhasil/Page_Capcinku/input_Masukkan kata sandi'), 'Ed8wonoQeo4/fTvRzDBAQw==')

WebUI.click(findTestObject('transaksi_tunai_berhasil/Page_Capcinku/button_Masuk'))

WebUI.click(findTestObject('transaksi_tunai_berhasil/Page_Capcinku/div_es madu'))

WebUI.click(findTestObject('transaksi_tunai_berhasil/Page_Capcinku/span_Pilih'))

WebUI.click(findTestObject('transaksi_tunai_berhasil/Page_Capcinku/button_Uang Pas'))

WebUI.click(findTestObject('transaksi_tunai_berhasil/Page_Capcinku/button_Masuk'))

WebUI.closeBrowser()

